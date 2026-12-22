# Secondhand Ties: Antwort + automatischer Google-Merchant-Feed-Import

## Context
Secondhand Ties (NL) möchte sein Sortiment kostenlos auf VintageFindr zeigen. Die Anbindung soll automatisch über den öffentlichen Google-Merchant-XML-Feed laufen. Der Feed ist gültig (RSS 2.0, `g:`-Namespace) und enthält 411 Produkte, alle gebraucht und auf Lager:
- 284 Krawatten
- 68 Einstecktücher
- 37 Manschettenknöpfe
- 22 Fliegen

Die Marken sind Designer wie Borrelli, Armani und Zegna, die Titel auf Englisch.

Ein XML-Feed-Import fehlt bisher. Partner kommen heute per CSV-Upload (`src/app/vendor/import/actions.ts`), über die Shopify-App oder über Einzel-Skripte (`../algolia_data/convert-awin.js`, `../csv/transform_momox_feed.py`) ins System.

Entscheidungen des Users:
- Antwort und automatischer Feed-Import, wiederverwendbar für weitere Shops.
- Zusage „dauerhaft kostenlos“.
- Aufnahme: meine Empfehlung ist ja. Es gibt schon gebrauchte Nicht-Vintage-Ware (Momox), Herren-Accessoires sind eine Nische ohne Konkurrenz, und das Risiko ist bei 411 Teilen klein.

Ein Risiko gibt es bei der Kostenzusage. Wird `click_credits_enabled` eingeschaltet, pausiert die SQL-Logik Händler ohne Paket automatisch (`supabase/sql/2026-12-09_click_credits_toggle_functions.sql`, auto_paused). Ohne Ausnahme pro Händler wäre „dauerhaft kostenlos“ also nicht haltbar.

## Schritte

### 0. Plan ablegen
Diesen Plan als `docs/plans/secondhand-ties-feed-import.md` ins Repo kopieren, neben `docs/seo/`. Danach auf Freigabe zur Umsetzung warten.

### 1. Antwort-Mail (Deutsch, ohne „kaufen“)
Inhalt:
- Ja, Aufnahme über den Merchant-Feed mit direkten Links auf die Produktseiten.
- Täglicher Bestandsabgleich: Verkaufte Teile verschwinden automatisch.
- Dauerhaft kostenlos: kein Abo, keine Klick- oder Einstellgebühren, keine Provision.
- Keine automatische Umstellung, keine Zahlungsdaten nötig.
- Nächster Schritt: Händlerkonto unter /vendor/register anlegen (bzw. wir legen es an), Logo und Kurzbeschreibung schicken.
- Hinweis: Titel und Kategorien ordnen wir selbst zu, Feed-Änderungen sind nicht nötig.

Die Antwort liefere ich als Text im Chat. Die Mail selbst verschickt der User.

### 2. Ausnahme „dauerhaft kostenlos“ pro Händler (SQL)
- Neue Migration `supabase/sql/2026-12-21_vendor_billing_exempt.sql` mit `vendors.billing_exempt boolean not null default false`.
- In den bestehenden Funktionen der Datei `2026-12-09_click_credits_toggle_functions.sql`:
  - `vendor_has_active_package` und `has_active_package` geben bei `billing_exempt` immer true zurück.
  - `decrement_vendor_clicks*` überspringen ausgenommene Händler.
  - Die Auto-Pause schließt `billing_exempt` aus.
- Die Vendor-UI blendet für ausgenommene Händler Pakete und Guthaben-Warnungen aus. Wiederverwendet wird `isClickCreditsEnabled`, `src/lib/clickCredits.ts`, kombiniert mit dem Vendor-Flag.
- Ausführen muss die Migration der User im Supabase-SQL-Editor. Ich habe keinen DB-Zugang zum Schreiben.

### 3. Feed-Import (wiederverwendbar)
- **`src/lib/feeds/googleMerchant.ts`:** Parser für Merchant-RSS/Atom, also `g:id`, `title`, `description`, `link`, `image_link`, `additional_image_link`, `price`, `availability`, `condition`, `brand`, `product_type`, `gender`. Als Ergebnis kommt eine neutrale `FeedProduct`-Liste heraus. Als XML-Parser kommt `fast-xml-parser` dazu, eine neue Dependency.
- **`src/lib/feeds/syncVendorFeed.ts`:** Abgleich gegen `products` eines Händlers über `external_product_id = g:id`:
  - neue Produkte einfügen
  - geänderte Produkte aktualisieren (Preis, Verfügbarkeit, Bilder)
  - Produkte, die im Feed fehlen oder nicht auf Lager sind, auf `is_active=false` / `deleted=true` setzen
- **Wiederverwendung:**
  - Den Feldaufbau (`productData`) und das Marken-, Kategorie- und Größen-Matching ziehe ich aus `importCSV` in eine gemeinsame Funktion, z. B. `src/lib/csv/buildProductRow.ts`. CSV-Import und Feed nutzen dann dieselbe Logik, ohne Verhaltensänderung beim CSV.
  - Die Bilder werden direkt von der Shop-Domain verlinkt (Hotlink-Modus wie im CSV-Import, ohne Bunny-Upload). Vorher prüfe ich, ob die CSP (`img-src https:`) das erlaubt. Das ist der Fall.
- **Zuordnung Secondhand Ties:** `product_type` „Men's accessories > Ties / Bow ties / Pocket squares / Cufflinks“ wird auf neue Kategorien gemappt, gender `male`. Dafür ist ein Mapping pro Feed nötig (`vendors.feed_category_map` als JSON oder eine Konstante je Feed-Typ).
- **Neue Spalten in der Migration aus Schritt 2:** `vendors.feed_url text`, `vendors.feed_last_synced_at`, `vendors.feed_last_result jsonb`.
- **Cron-Route `src/app/api/cron/vendor-feeds/route.ts`:** gleiches Muster wie `src/app/api/cron/saved-search-alerts/route.ts` (Bearer `CRON_SECRET`, POST). Sie synchronisiert alle Händler mit `feed_url`. Den Aufruf einmal täglich richtet der User im bestehenden Scheduler ein, genau wie bei den Saved-Search-Alerts.
- **Admin:** In `/admin/settings` bzw. im Händler-Admin ein Feld „Feed-URL“ und ein Button „Jetzt synchronisieren“. Optional, falls der Aufwand klein bleibt.

### 4. Kategorie in Directus (per MCP)
- Unter „Accessoires“ vier Unterkategorien anlegen (Entscheidung des Users): Krawatten, Fliegen, Einstecktücher, Manschettenknöpfe. „Fliegen“ hat nur 22 Teile; zunächst prüfen, ob dünne Kategorieseiten automatisch auf noindex laufen (wie bei Trainingsjacken), sonst bewusst noindex setzen.
- Keywords (krawatte, tie, fliege, bow tie, einstecktuch, pocket square, manschettenknöpfe, cufflinks) ergänzen, damit `getCategoryKeywords` greift.
- Fehlende Marken (Borrelli, Vitaliano Pancaldi, Canali …) laufen über die bestehenden `brand_suggestions`. Alternativ legt der User sie vorab in Directus `brands` an.

### 5. Algolia
- Laut User synchronisiert ein Supabase-Connector `products` automatisch nach Algolia. Der Feed-Import schreibt deshalb nur in `products`.
- Prüfen: Kommen deaktivierte oder gelöschte Produkte (`is_active=false` / `deleted=true`) im Index als entfernt an? Und ist die neue Kategorie als Facette filterbar? Das prüfe ich nach dem ersten Sync per Algolia-Suche mit dem Public-Key.

## Verifikation
- **Unit-Tests (Vitest):**
  - Parser gegen eine gekürzte Kopie des Feeds als Fixture in `tests/fixtures/`.
  - Sync-Diff: neu, geändert, entfernt, nicht vorrätig.
  - Kategorie-Mapping.
- `npx tsc --noEmit`, `npm test`, eslint auf die geänderten Dateien, Farbprüfung (vintage-colors) für eventuelle UI-Teile.
- **Lokal:**
  - Händler mit `feed_url` anlegen.
  - Cron-Route per `curl -X POST -H "Authorization: Bearer $CRON_SECRET" localhost:3080/api/cron/vendor-feeds` aufrufen.
  - Prüfen: 411 Produkte in `products`, ein zweiter Lauf erzeugt 0 neue, ein entferntes Feed-Item wird deaktiviert.
- Nach Migration und Deploy Stichproben auf `/vintage/accessoires/...` und die Produktlinks auf secondhandties.com.
- **SQL:** Mit `billing_exempt=true` und eingeschaltetem Klick-Modell bleibt der Händler aktiv, und es wird kein Klick abgezogen.
