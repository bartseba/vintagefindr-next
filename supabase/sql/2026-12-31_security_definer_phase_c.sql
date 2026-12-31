-- Härtung Phase C (31.12.2026): restliche unnötige RPC-Rechte entziehen.
--
-- Ergebnis der Policy-/View-Analyse:
--   * is_admin, _is_admin           -> in vielen RLS-Policies (Admin-Zugriff) -> BLEIBEN.
--     (Policies werden auch für anon/authenticated ausgewertet; ohne EXECUTE
--      würden normale Abfragen auf products/vendors/... fehlschlagen.)
--   * is_product_publicly_visible   -> Policy "Anyone can read active products" -> BLEIBT.
--   * active_vendor_products (View) nutzt eine der Paket-Funktionen; Funktionen in
--     Views werden mit den Rechten des Aufrufers ausgeführt -> dort genutzte BLEIBEN.
--
-- Dieses Skript prüft das zur Laufzeit selbst: Es entzieht anon/authenticated das
-- EXECUTE-Recht nur für Kandidaten, die in KEINER Policy, KEINER View und KEINER
-- SECURITY-INVOKER-Funktion vorkommen. Was es tut, steht in den NOTICE-Meldungen.
--
-- Zusätzlich: create_user_profile wird nur noch von eingeloggten Nutzern aufgerufen
-- (api/create-user-profile nutzt den Session-Client) -> anon entfällt.
--
-- Im Supabase SQL-Editor ausführen. Idempotent.

BEGIN;

-- 1. create_user_profile: nur noch authenticated
REVOKE EXECUTE ON FUNCTION public.create_user_profile(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_user_profile(uuid, text, text, text, text) TO authenticated, service_role;

-- 2. Paket-/Schalter-Helfer nur entziehen, wenn sie nirgends öffentlich gebraucht werden
DO $$
DECLARE
  c record;
  v_used text;
BEGIN
  FOR c IN
    SELECT * FROM (VALUES
      ('has_active_package',             'public.has_active_package(uuid)'),
      ('vendor_has_active_package',      'public.vendor_has_active_package(uuid)'),
      ('vendor_has_active_subscription', 'public.vendor_has_active_subscription(uuid)'),
      ('click_credits_enabled',          'public.click_credits_enabled()')
    ) AS t(fname, signature)
  LOOP
    -- \m = Wortanfang: "has_active_package" trifft nicht "vendor_has_active_package"
    SELECT string_agg(src, ', ') INTO v_used FROM (
      SELECT 'Policy ' || tablename || '/' || policyname AS src
      FROM pg_policies
      WHERE coalesce(qual, '') || ' ' || coalesce(with_check, '') ~ ('\m' || c.fname || '\(')
      UNION ALL
      SELECT 'View ' || schemaname || '.' || viewname
      FROM pg_views
      WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
        AND definition ~ ('\m' || c.fname || '\(')
      UNION ALL
      SELECT 'Invoker-Funktion ' || p.proname
      FROM pg_proc p
      WHERE p.pronamespace = 'public'::regnamespace
        AND NOT p.prosecdef
        AND p.prosrc ~ ('\m' || c.fname || '\(')
    ) s;

    IF v_used IS NULL THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', c.signature);
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', c.signature);
      RAISE NOTICE 'ENTZOGEN: % (nirgends öffentlich genutzt)', c.signature;
    ELSE
      RAISE NOTICE 'BEHALTEN: % (genutzt in: %)', c.signature, v_used;
    END IF;
  END LOOP;
END $$;

COMMIT;

-- Kontrolle:
-- SELECT p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE')          AS anon,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated
-- FROM pg_proc p
-- WHERE p.pronamespace = 'public'::regnamespace AND p.prosecdef
-- ORDER BY 1;

-- Rollback:
-- GRANT EXECUTE ON FUNCTION public.create_user_profile(uuid, text, text, text, text) TO anon;
-- GRANT EXECUTE ON FUNCTION public.has_active_package(uuid) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.vendor_has_active_package(uuid) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.vendor_has_active_subscription(uuid) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.click_credits_enabled() TO anon, authenticated;
