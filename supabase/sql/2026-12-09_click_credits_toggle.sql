-- Klickguthaben-Schalter: VintageFindr ist vorerst kostenlos für alle Händler.
-- Erscheint unter /admin/settings ("Zahlungseinstellungen") als Checkbox.
-- false = keine Pakete/Preise/Stripe sichtbar, kein Klickabzug, keine
--         Ausblendung von Produkten wegen fehlenden Guthabens.
-- Einmalig im Supabase SQL-Editor ausführen. Idempotent.

insert into public.platform_settings (key, value, category, description, is_public)
select
  'click_credits_enabled',
  'false',
  'payment',
  'Klickguthaben & Pakete aktiv. Aus = kostenlos für alle Händler (keine Pakete, kein Stripe, kein Klickabzug).',
  false
where not exists (
  select 1 from public.platform_settings where key = 'click_credits_enabled'
);

-- TODO (siehe Plan Schritt 4): DB-Funktionen, die Guthaben abziehen bzw.
-- Produkte ohne Paket ausblenden (u. a. track_product_click), müssen diesen
-- Schalter prüfen. Fundstellen ermitteln mit:
--
--   select n.nspname, p.proname
--   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--   where n.nspname = 'public'
--     and pg_get_functiondef(p.oid) ilike any (array['%vendor_packages%','%clicks_remaining%','%has_active_package%']);
