-- Klickguthaben-Schalter in den DB-Funktionen berücksichtigen.
-- Voraussetzung: 2026-12-09_click_credits_toggle.sql wurde ausgeführt.
--
-- Schalter AUS (platform_settings.click_credits_enabled = false):
--   * Alle Händler gelten als "mit aktivem Paket" -> Produkte sichtbar.
--   * Keine Klicks werden abgezogen (Klicks werden weiter gezählt).
--   * Sichtbarkeits-Jobs blenden nichts aus, nur zuvor auto-pausierte
--     Produkte werden wieder eingeblendet.
-- Schalter AN: exakt das bisherige Verhalten.
--
-- Im Supabase SQL-Editor ausführen. Idempotent (CREATE OR REPLACE).

-- ---------------------------------------------------------------------------
-- 0. Helper
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.click_credits_enabled()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  -- value kann je nach Spaltentyp true / 'true' / '"true"' sein.
  -- Fehlt die Zeile -> false (kostenlos, fail-closed wie im Next-Code).
  SELECT COALESCE(
    (SELECT trim(both '"' from value::text) = 'true'
     FROM public.platform_settings
     WHERE key = 'click_credits_enabled'
     LIMIT 1),
    false
  );
$function$;

-- ---------------------------------------------------------------------------
-- 1. "Hat aktives Paket?" -> bei Schalter AUS immer true
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.vendor_has_active_package(p_vendor_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_has_active_subscription BOOLEAN;
  v_has_active_package BOOLEAN;
BEGIN
  -- Klickguthaben deaktiviert: VintageFindr ist kostenlos, alle sichtbar.
  IF NOT public.click_credits_enabled() THEN
    RETURN true;
  END IF;

  -- Check for active subscription
  SELECT EXISTS (
    SELECT 1
    FROM public.vendor_subscriptions
    WHERE vendor_id = p_vendor_id
      AND status = 'active'
      AND current_period_end > NOW()
  ) INTO v_has_active_subscription;

  -- Check for active payment package
  SELECT EXISTS (
    SELECT 1
    FROM public.vendor_payment_packages
    WHERE vendor_id = p_vendor_id
      AND status = 'active'
      AND clicks_remaining > 0
      AND valid_until > NOW()
  ) INTO v_has_active_package;

  RETURN v_has_active_subscription OR v_has_active_package;
END;
$function$;

CREATE OR REPLACE FUNCTION public.has_active_package(p_vendor_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_has_active_subscription BOOLEAN;
v_has_active_package BOOLEAN;
BEGIN
IF NOT public.click_credits_enabled() THEN
RETURN true;
END IF;

SELECT EXISTS (
SELECT 1
FROM public.vendor_subscriptions
WHERE vendor_id = p_vendor_id
AND status = 'active'
AND current_period_end > NOW()
) INTO v_has_active_subscription;

SELECT EXISTS (
SELECT 1
FROM public.vendor_payment_packages
WHERE vendor_id = p_vendor_id
AND status = 'active'
AND valid_until > NOW()
AND clicks_remaining > 0
) INTO v_has_active_package;

RETURN v_has_active_subscription OR v_has_active_package;
END;
$function$;

-- ---------------------------------------------------------------------------
-- 2. Klickabzug -> bei Schalter AUS nichts abziehen
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.decrement_vendor_clicks_packages(p_vendor_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_package_id uuid;
v_clicks_remaining integer;
BEGIN
IF NOT public.click_credits_enabled() THEN
RETURN json_build_object('success', true, 'credits_disabled', true);
END IF;

SELECT id, clicks_remaining INTO v_package_id, v_clicks_remaining
FROM public.vendor_payment_packages
WHERE vendor_id = p_vendor_id
AND status = 'active'
AND clicks_remaining > 0
AND valid_until > now()
ORDER BY purchased_at ASC
LIMIT 1;

IF v_package_id IS NULL THEN
RETURN json_build_object('success', false, 'error', 'No active package with remaining clicks found');
END IF;

UPDATE public.vendor_payment_packages
SET
clicks_remaining = clicks_remaining - 1,
clicks_used = clicks_used + 1,
status = CASE WHEN clicks_remaining - 1 = 0 THEN 'depleted'::public.package_status ELSE status END,
updated_at = now()
WHERE id = v_package_id;

RETURN json_build_object('success', true, 'clicks_remaining', v_clicks_remaining - 1);
END;
$function$;

CREATE OR REPLACE FUNCTION public.decrement_vendor_clicks(p_vendor_id uuid)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
v_subscription_id uuid;
v_clicks_remaining integer;
BEGIN
IF NOT public.click_credits_enabled() THEN
RETURN json_build_object('success', true, 'credits_disabled', true);
END IF;

SELECT id, clicks_remaining INTO v_subscription_id, v_clicks_remaining
FROM public.vendor_subscriptions
WHERE vendor_id = p_vendor_id
AND status = 'active'
AND clicks_remaining > 0
AND current_period_end > now()
ORDER BY current_period_end ASC
LIMIT 1;

IF v_subscription_id IS NULL THEN
RETURN json_build_object('success', false, 'error', 'No active subscription with remaining clicks found');
END IF;

UPDATE public.vendor_subscriptions
SET clicks_remaining = clicks_remaining - 1, clicks_used = clicks_used + 1, updated_at = now()
WHERE id = v_subscription_id;

RETURN json_build_object('success', true, 'clicks_remaining', v_clicks_remaining - 1);
END;
$function$;

-- ---------------------------------------------------------------------------
-- 3. Sichtbarkeits-Jobs -> bei Schalter AUS nichts ausblenden
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._update_products_visibility_packages()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  begin
    -- Klickguthaben deaktiviert: nur wieder einblenden, nie ausblenden.
    if not public.click_credits_enabled() then
      update public.products
      set is_active = true, auto_paused = false
      where is_active = false
        and auto_paused = true
        and deleted = false;
      return;
    end if;

    update public.products
    set is_active = false, auto_paused = true
    where vendor_id in (
      select id from public.vendors
      where id not in (
        select vendor_id
        from public.vendor_payment_packages
        where status = 'active'
          and clicks_remaining > 0
          and valid_until > now()
      )
    )
    and is_active = true;

    update public.products
    set is_active = true, auto_paused = false
    where vendor_id in (
      select vendor_id
      from public.vendor_payment_packages
      where status = 'active'
        and clicks_remaining > 0
        and valid_until > now()
    )
    and is_active = false
    and auto_paused = true
    and deleted = false;
  end;
  $function$;

-- Altes Abo-Modell: würde ohne Abo ALLE Produkte deaktivieren (ohne
-- auto_paused-Markierung). Bei Schalter AUS komplett überspringen.
CREATE OR REPLACE FUNCTION public._update_products_visibility()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
IF NOT public.click_credits_enabled() THEN
RETURN;
END IF;

UPDATE public.products
SET is_active = false
WHERE vendor_id IN (
SELECT id FROM public.vendors
WHERE id NOT IN (
SELECT vendor_id
FROM public.vendor_subscriptions
WHERE status = 'active'
AND clicks_remaining > 0
AND current_period_end > now()
)
)
AND is_active = true;

UPDATE public.products
SET is_active = true
WHERE vendor_id IN (
SELECT vendor_id
FROM public.vendor_subscriptions
WHERE status = 'active'
AND clicks_remaining > 0
AND current_period_end > now()
)
AND is_active = false
AND deleted = false;
END;
$function$;

-- ---------------------------------------------------------------------------
-- 4. Einmalig: wegen fehlenden Guthabens pausierte Produkte wieder einblenden
--    (entspricht dem AUS-Zweig von _update_products_visibility_packages).
-- ---------------------------------------------------------------------------
SELECT public._update_products_visibility_packages();
