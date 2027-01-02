# Search Console: Einreichung Januar 2027

Stand: 01.01.2027. Der Index-Status jeder URL wurde über die URL-Prüfung der Search Console API abgefragt. Geprüft wurden alle Seiten, die am 30. und 31.12.2026 neu angelegt oder überarbeitet wurden, dazu die neuen Sammelseiten `/vintage/oberteile` und `/vintage/outerwear`.

Vorgänger: [gsc-einreichung.md](gsc-einreichung.md) (Stand 21.12.2026).

**Vorgehen:**
1. Einmalig unter „Sitemaps“ die `https://vintagefindr.de/sitemap.xml` neu einreichen. Sie enthält seit 01.01. keine noindex-Seiten mehr, also 183 statt 248 URLs.
2. Pro URL: Search Console → URL oben einfügen → „Indexierung beantragen“.
3. Google erlaubt nur etwa 10 Anträge pro Tag, deshalb sind die Anträge auf 5 Tage verteilt.

**Was heute behoben wurde:**
- Kategorieseiten hingen zeitweise, und Google bekam Serverfehler. Ursache war das Algolia-IP-Limit. Der Server nutzt jetzt einen eigenen Schlüssel.
- Bei einem Algolia-Fehler wurden Kategorieseiten fälschlich auf noindex gesetzt. Das passiert nicht mehr.
- `/vintage/oberteile` (3.830 Produkte) und `/vintage/outerwear` (498) waren leer und auf noindex. Jetzt haben sie Produkte.

## Tag 1 – neue und wichtigste Seiten

| ✓ | URL | Status 01.01. |
|---|---|---|
| [ ] | https://vintagefindr.de/vintage/oberteile | 5xx (Crawl 11.10.2026), jetzt mit Produkten |
| [ ] | https://vintagefindr.de/vintage/outerwear | nicht bekannt, jetzt mit Produkten |
| [ ] | https://vintagefindr.de/ratgeber/old-money-style | nicht bekannt (neu 30.12.) |
| [ ] | https://vintagefindr.de/ratgeber/preppy-style | nicht bekannt (neu 30.12.) |
| [ ] | https://vintagefindr.de/ratgeber/80er | gecrawlt, nicht indexiert (24.12.), seitdem erweitert |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops | gecrawlt, nicht indexiert (21.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/berlin | gecrawlt, nicht indexiert (21.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/koeln | gecrawlt, nicht indexiert (21.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/puma-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/reebok-vintage-guide | nicht bekannt |

## Tag 2 – Städte und Marken

| ✓ | URL | Status 01.01. |
|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/leipzig | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/dresden | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/nuernberg | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/muenster | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/bochum | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/duisburg | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/wuppertal | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/vintage-shops/bielefeld | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/champion-vintage-guide | gecrawlt, nicht indexiert (22.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/tommy-hilfiger-vintage-guide | gecrawlt, nicht indexiert (31.12.2026) |

## Tag 3 – Marken-Guides

| ✓ | URL | Status 01.01. |
|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/marken/new-balance-vintage-guide | gecrawlt, nicht indexiert (10.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/vans-vintage-guide | gecrawlt, nicht indexiert (10.12.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/lacoste-vintage-guide | gecrawlt, nicht indexiert (15.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/wrangler-vintage-guide | gecrawlt, nicht indexiert (28.10.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/dickies-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/kappa-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/umbro-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/ellesse-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/nautica-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/dkny-vintage-guide | nicht bekannt |

## Tag 4 – weitere Marken und Styles

| ✓ | URL | Status 01.01. |
|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/marken/berghaus-vintage-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/marken/diadora-vintage-guide | gecrawlt, nicht indexiert (27.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/jack-wolfskin-vintage-guide | gecrawlt, nicht indexiert (21.04.2026, damals mit falschem Canonical; live jetzt korrekt) |
| [ ] | https://vintagefindr.de/ratgeber/marken/salomon-vintage-guide | gecrawlt, nicht indexiert (19.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/polo-sport-vintage-guide | gecrawlt, nicht indexiert (12.10.2026) |
| [ ] | https://vintagefindr.de/ratgeber/marken/thrasher-vintage-guide | gecrawlt, nicht indexiert (01.08.2026) |
| [ ] | https://vintagefindr.de/ratgeber/casuals-vintage-guide | gecrawlt, nicht indexiert (04.11.2026) |
| [ ] | https://vintagefindr.de/ratgeber/cargo-pants-guide | gecrawlt, nicht indexiert (18.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/vintage-hoodies-guide | gecrawlt, nicht indexiert (07.10.2026) |
| [ ] | https://vintagefindr.de/ratgeber/vintage-bomber-jacken-guide | gecrawlt, nicht indexiert (20.08.2026) |

## Tag 5 – Kleidungs-Guides

| ✓ | URL | Status 01.01. |
|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/vintage-windbreaker-guide | gecrawlt, nicht indexiert (21.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/vintage-trackpants-guide | nicht bekannt |
| [ ] | https://vintagefindr.de/ratgeber/trainings-jacken | gecrawlt, nicht indexiert (28.09.2026) |
| [ ] | https://vintagefindr.de/ratgeber/trikots | gecrawlt, nicht indexiert (14.09.2026) |

## Bereits indexiert, kein Antrag nötig

Google holt die Änderungen vom 30. und 31.12. bei diesen Seiten beim nächsten Crawl von selbst ab.

- **Dekaden:** `/ratgeber/90er`, `/ratgeber/y2k`
- **Marken:**
  - `/ratgeber/marken/stone-island-vintage-guide`
  - `/ratgeber/marken/the-north-face-vintage-guide`
  - `/ratgeber/marken/adidas-vintage-guide`
  - `/ratgeber/marken/nike-vintage-guide`
  - `/ratgeber/carhartt-vintage-guide`
  - `/ratgeber/levis-501-505-guide`
  - `/ratgeber/marken/patagonia-vintage-guide`
  - `/ratgeber/marken/fila-vintage-guide`
  - `/ratgeber/marken/asics-vintage-guide`
  - `/ratgeber/marken/mammut-vintage-guide`
  - `/ratgeber/marken/sergio-tacchini-vintage-guide`
- **Styles und Kleidung:** `/ratgeber/hip-hop-vintage-guide`, `/ratgeber/skate-vintage-guide`, `/ratgeber/klassiker/vintage-polos-guide`
- **Städte:** Hamburg, München, Frankfurt am Main, Stuttgart, Düsseldorf, Dortmund, Essen, Bremen, Hannover, Bonn
- **Grundlagen:**
  - `/ratgeber/was-ist-vintage`
  - `/ratgeber/was-ist-second-hand`
  - `/ratgeber/was-ist-retro`
  - `/ratgeber/pflege-reparieren`
  - `/ratgeber/groessen-masse`
  - `/ratgeber/nachhaltigkeit-vintage`
  - `/ratgeber/recycling-upcycling`

## Danach

- In etwa einer Woche, um den 08.01.2027, den Status der 44 eingereichten URLs erneut prüfen.
- Stehen Seiten nach 2–4 Wochen weiter auf „Gecrawlt – zurzeit nicht indexiert“, liegt es am Inhalt, nicht an der Technik. Dann den Text überarbeiten und erneut einreichen.

## 404-Bericht „Nicht gefunden“ (Export vom 01.01.2027)

- **Umfang:** 568 URLs, davon 433 verschiedene Pfade, zuletzt gecrawlt vor allem zwischen August und Oktober 2026.
- **Herkunft:** alte Marken-Kategorie-Pfade aus der Zeit vor dem Umbau, etwa `/vintage/nike/fleece/sweatshirt` oder `/vintage/champion/pullover/hoodies`. Dazu kommen Varianten mit `www.`, `http://`, `?modal=login` und `?page=1`.
- **Fix:**
  - `src/lib/legacyRedirects.ts` leitet alte Pfade per 308 auf ihren Nachfolger um. Das greift nur, wenn die Seite sonst 404 wäre und das Ziel existiert.
  - `/ratgeber/city-guide` und `/ratgeber/shopping/city-guide` leiten auf `/ratgeber/vintage-shops` um.
  - 7 Footer-Vorlagen in Directus (`seo_brand_footer`) sind korrigiert.
- **Lokal geprüft:** Alle 433 Pfade liefern entweder 308 auf ein Ziel mit 200 (424) oder direkt 200 (8).
- **Nach dem Deploy:** Im 404-Bericht „Fehlerbehebung validieren“ starten.
