-- Härtung Phase B (31.12.2026): Tracking- und Audit-RPCs nur noch für service_role.
--
-- VORAUSSETZUNG – erst ausführen, wenn der Code-Deploy live ist, der diese
-- Funktionen über den Service-Role-Client aufruft (getSupabaseAdminClientOrNull in
-- src/lib/supabase/server.ts; genutzt in go-redirect.ts, api/track-impression,
-- lib/audit.ts) UND SUPABASE_SECRET_KEYS in Railway gesetzt ist.
-- Sonst werden Klicks/Impressions/Audit-Logs nicht mehr geschrieben
-- (die Weiterleitung zum Shop funktioniert trotzdem).
--
-- Bleiben öffentlich (harmlos bzw. für Registrierung nötig):
--   check_username_exists, health_check
--
-- Im Supabase SQL-Editor ausführen. Idempotent. Rollback am Ende.

BEGIN;

DO $$
DECLARE
  f text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'public.track_product_click(uuid, uuid, text, text, text)',
    'public.track_product_impression(uuid, uuid, text, text, text)',
    'public.insert_audit_log(uuid, text, text, text, text, jsonb, jsonb, jsonb)'
  ] LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f);
  END LOOP;
END $$;

COMMIT;

-- Kontrolle: alle drei Zeilen müssen anon = false, authenticated = false zeigen.
-- SELECT p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE')          AS anon,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated,
--        has_function_privilege('service_role', p.oid, 'EXECUTE')  AS service_role
-- FROM pg_proc p
-- WHERE p.pronamespace = 'public'::regnamespace
--   AND p.proname IN ('track_product_click', 'track_product_impression', 'insert_audit_log');

-- Rollback:
-- GRANT EXECUTE ON FUNCTION public.track_product_click(uuid, uuid, text, text, text) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.track_product_impression(uuid, uuid, text, text, text) TO anon, authenticated;
-- GRANT EXECUTE ON FUNCTION public.insert_audit_log(uuid, text, text, text, text, jsonb, jsonb, jsonb) TO anon, authenticated;
