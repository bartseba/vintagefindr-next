-- Härtung der SECURITY-DEFINER-Funktionen (Supabase Security Advisor, 31.12.2026)
--
-- Phase A: reine DB-Änderung, kein Code-Deploy nötig.
--   1. Interne Funktionen (Cron, Trigger, E-Mail-Queue, Klick-Abzug) sind nicht
--      mehr über /rest/v1/rpc aufrufbar. service_role und postgres (pg_cron,
--      Edge Functions mit Service-Key) behalten das Recht.
--   2. create_vendor_profile: nur noch für den eigenen Account.
--   3. Händler-Statistiken: nur noch der eigene Händler (oder ein Admin).
--   4. is_product_publicly_visible: fester search_path.
--
-- Bewusst NICHT angefasst, weil die App sie mit dem Anon-Key aufruft:
--   track_product_click, track_product_impression, insert_audit_log,
--   check_username_exists, health_check  -> Phase B (Service-Role-Client im Code).
-- Ebenfalls unverändert (werden in RLS-Policies / vom Login genutzt):
--   is_admin, _is_admin, has_active_package, vendor_has_active_package,
--   vendor_has_active_subscription, create_user_profile (prüft auth.uid()),
--   approve/reject/request_package_extension (prüfen Admin bzw. Besitz).
--
-- Im Supabase SQL-Editor ausführen. Idempotent. Rollback am Ende der Datei.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Interne Funktionen nicht mehr öffentlich aufrufbar
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'public.get_audit_logs(uuid, text, text, text, timestamp without time zone, timestamp without time zone, integer, integer)',
    'public.get_pending_emails(integer)',
    'public.process_email_queue(text, integer)',
    'public.update_email_queue_status(uuid, text, integer, text, timestamp without time zone)',
    'public.decrement_vendor_clicks(uuid)',
    'public.decrement_vendor_clicks_packages(uuid)',
    'public.expire_old_packages()',
    'public.cleanup_old_impressions()',
    'public._update_products_visibility()',
    'public._update_products_visibility_packages()',
    'public.check_low_credit_and_notify()',
    'public.handle_new_user_signup()',
    'public.populate_product_vendor_info()',
    'public.log_admin_activity(text, text, uuid, jsonb)',
    'public.get_vendor_subscription_info(uuid)',
    'public.get_product_impressions_count(uuid, timestamp with time zone, timestamp with time zone)',
    'public.get_vendor_impressions_count(uuid, timestamp with time zone, timestamp with time zone)',
    'public.is_package_eligible_for_extension(uuid)'
  ] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 2. create_vendor_profile nur für den eigenen Account
--    (Body unverändert bis auf den Auth-Check am Anfang.)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_vendor_profile(p_user_id uuid, p_first_name text, p_last_name text, p_email text, p_store_name text, p_store_website text DEFAULT NULL::text, p_store_location text DEFAULT NULL::text, p_ecommerce_platform text DEFAULT NULL::text, p_inventory_system text DEFAULT NULL::text, p_number_of_items integer DEFAULT NULL::integer, p_accepted_terms boolean DEFAULT false, p_company_name text DEFAULT NULL::text, p_company_address text DEFAULT NULL::text, p_company_legal_form text DEFAULT NULL::text, p_confirmed_business_status boolean DEFAULT false)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_vendor_id uuid;
v_starter_clicks integer;
v_valid_until timestamptz;
BEGIN
IF auth.uid() IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN
RETURN json_build_object('success', false, 'error', 'Unauthorized');
END IF;

IF EXISTS (SELECT 1 FROM public.vendors WHERE user_id = p_user_id) THEN
RETURN json_build_object('success', false, 'error', 'Vendor profile already exists');
END IF;

SELECT COALESCE((value)::text::integer, 30)
INTO v_starter_clicks
FROM public.platform_settings
WHERE key = 'vendor_starter_clicks';

v_valid_until := now() + interval '365 days';

INSERT INTO public.vendors (
user_id, first_name, last_name, email, store_name, store_website,
store_location, ecommerce_platform, inventory_system, number_of_items,
status, accepted_terms_at, company_name, company_address,
company_legal_form, confirmed_business_status
) VALUES (
p_user_id, p_first_name, p_last_name, p_email, p_store_name, p_store_website,
p_store_location, p_ecommerce_platform, p_inventory_system, p_number_of_items,
'pending',
CASE WHEN p_accepted_terms THEN now() ELSE NULL END,
p_company_name, p_company_address, p_company_legal_form, p_confirmed_business_status
)
RETURNING id INTO v_vendor_id;

INSERT INTO public.vendor_payment_packages (
vendor_id, stripe_order_id, package_name, status, clicks_total,
clicks_remaining, clicks_used, price_amount, currency, purchased_at, valid_until
) VALUES (
v_vendor_id,
'starter_' || v_vendor_id || '_' || extract(epoch from now())::bigint,
'Starter', 'active', v_starter_clicks, v_starter_clicks, 0,
0.00, 'EUR', now(), v_valid_until
);

RETURN json_build_object('success', true, 'vendor_id', v_vendor_id);
EXCEPTION
WHEN OTHERS THEN
RETURN json_build_object('success', false, 'error', SQLERRM);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.create_vendor_profile(uuid, text, text, text, text, text, text, text, text, integer, boolean, text, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_vendor_profile(uuid, text, text, text, text, text, text, text, text, integer, boolean, text, text, text, boolean) TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3. Händler-Statistiken nur für den eigenen Händler oder Admins
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._can_access_vendor(p_vendor_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT auth.uid() IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.vendors WHERE id = p_vendor_id AND user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
$function$;

REVOKE EXECUTE ON FUNCTION public._can_access_vendor(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public._can_access_vendor(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.get_vendor_package_info(p_vendor_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_result json;
BEGIN
  IF NOT public._can_access_vendor(p_vendor_id) THEN
    RETURN NULL;
  END IF;

  SELECT json_build_object(
    'has_active_package', public.vendor_has_active_package(p_vendor_id),
    'total_clicks_remaining', (
      SELECT COALESCE(SUM(clicks_remaining), 0)
      FROM public.vendor_payment_packages
      WHERE vendor_id = p_vendor_id
        AND status = 'active'
        AND valid_until > NOW()
    ),
    'packages', (
      SELECT COALESCE(json_agg(package_data), '[]'::json)
      FROM (
        SELECT json_build_object(
          'id', id,
          'package_name', package_name,
          'clicks_total', clicks_total,
          'clicks_remaining', clicks_remaining,
          'clicks_used', clicks_used,
          'status', status,
          'purchased_at', purchased_at,
          'valid_until', valid_until
        ) as package_data
        FROM public.vendor_payment_packages
        WHERE vendor_id = p_vendor_id
          AND status = 'active'
          AND valid_until > NOW()
        ORDER BY purchased_at DESC
      ) subquery
    )
  ) INTO v_result;

  RETURN v_result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_vendor_package_history(p_vendor_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_result json;
BEGIN
  IF NOT public._can_access_vendor(p_vendor_id) THEN
    RETURN NULL;
  END IF;

  SELECT json_build_object(
    'total_packages', COUNT(*),
    'total_clicks_used', COALESCE(SUM(clicks_used), 0),
    'packages', COALESCE(json_agg(
      json_build_object(
        'id', id,
        'package_name', package_name,
        'status', status,
        'clicks_total', clicks_total,
        'clicks_used', clicks_used,
        'clicks_remaining', clicks_remaining,
        'purchased_at', purchased_at,
        'valid_until', valid_until,
        'extended_at', extended_at,
        'stripe_order_id', stripe_order_id
      ) ORDER BY purchased_at DESC
    ), '[]'::json)
  )
  INTO v_result
  FROM public.vendor_payment_packages
  WHERE vendor_id = p_vendor_id;

  RETURN COALESCE(v_result, json_build_object(
    'total_packages', 0,
    'total_clicks_used', 0,
    'packages', '[]'::json
  ));
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_vendor_impression_trends(p_vendor_id uuid, p_start_date timestamp with time zone, p_end_date timestamp with time zone)
 RETURNS TABLE(date text, impressions bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
SELECT
TO_CHAR(DATE_TRUNC('day', viewed_at), 'YYYY-MM-DD') as date,
COUNT(*) as impressions
FROM public.product_impressions
WHERE vendor_id = p_vendor_id
AND viewed_at >= p_start_date
AND viewed_at <= p_end_date
AND public._can_access_vendor(p_vendor_id)
GROUP BY DATE_TRUNC('day', viewed_at)
ORDER BY DATE_TRUNC('day', viewed_at) ASC;
$function$;

DO $$
DECLARE
  f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'public.get_vendor_package_info(uuid)',
    'public.get_vendor_package_history(uuid)',
    'public.get_vendor_impression_trends(uuid, timestamp with time zone, timestamp with time zone)'
  ] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 4. Fester search_path (Linter 0011). 'public', weil der Body unqualifizierte
--    Namen (vendors, vendor_has_active_package) nutzt.
-- ---------------------------------------------------------------------------
ALTER FUNCTION public.is_product_publicly_visible(uuid, boolean, boolean) SET search_path = public;

COMMIT;

-- ---------------------------------------------------------------------------
-- Kontrolle danach: Wer darf welche DEFINER-Funktion ausführen?
-- ---------------------------------------------------------------------------
-- SELECT p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE')          AS anon,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated
-- FROM pg_proc p
-- WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
-- ORDER BY 1;

-- ---------------------------------------------------------------------------
-- Rollback (nur bei Problemen): Rechte wiederherstellen
-- ---------------------------------------------------------------------------
-- DO $$
-- DECLARE f text;
-- BEGIN
--   FOREACH f IN ARRAY ARRAY[
--     'public.get_audit_logs(uuid, text, text, text, timestamp without time zone, timestamp without time zone, integer, integer)',
--     'public.get_pending_emails(integer)',
--     'public.process_email_queue(text, integer)',
--     'public.update_email_queue_status(uuid, text, integer, text, timestamp without time zone)',
--     'public.decrement_vendor_clicks(uuid)',
--     'public.decrement_vendor_clicks_packages(uuid)',
--     'public.expire_old_packages()',
--     'public.cleanup_old_impressions()',
--     'public._update_products_visibility()',
--     'public._update_products_visibility_packages()',
--     'public.check_low_credit_and_notify()',
--     'public.handle_new_user_signup()',
--     'public.populate_product_vendor_info()',
--     'public.log_admin_activity(text, text, uuid, jsonb)',
--     'public.get_vendor_subscription_info(uuid)',
--     'public.get_product_impressions_count(uuid, timestamp with time zone, timestamp with time zone)',
--     'public.get_vendor_impressions_count(uuid, timestamp with time zone, timestamp with time zone)',
--     'public.is_package_eligible_for_extension(uuid)'
--   ] LOOP
--     EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO anon, authenticated', f);
--   END LOOP;
-- END $$;
