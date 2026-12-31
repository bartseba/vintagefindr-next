# Keyword-Recherche Stil-Trends, Levi's und Jahrzehnt-Mode (ohne Kostüm)

Stand: 30.12.2026. Daten: OpenSEO (DataForSEO), Deutschland, Deutsch, Suchvolumen pro Monat.
- Keywords mit Kostüm, Fasching, Karneval oder Party haben wir bewusst nicht abgefragt.
- Die KD (Keyword-Schwierigkeit) steht fast überall auf 0 und ist für Deutschland nicht verlässlich.
- Bestand: Algolia-Volltextsuche vom 30.12.2026. Produkttitel sind generisch, etwa „Levis Damen Jeans, Blau, Gr. W29“. Sie enthalten keine Modellnummern und keine Begriffe wie „College“ oder „Fleece“.

## Rangliste der Themen

| Rang | Thema | Ziel-Keywords (Volumen) | Seite | Bestand |
|---|---|---|---|---|
| 1 | **Levi's Vintage: 501, 505, 517, 550** | levis 505 (3.600), levis 517 (2.900), levis 501 original (1.000), levis 550 (1.000), levis 501 vintage (880), levis vintage (390), vintage levis (260), levis big e (110). Dazu die Kopf-Keywords levis 501 (33.100), 501 herren (8.100) und 501 damen (6.600). Bei denen zeigt Google aber fast nur Shops. | Ausbau von `levis-501-505-guide` (id 59, nur 285 Wörter) | 1.146 Levi's-Jeans, Brand-Wert `Levis` |
| 2 | **Old Money Style** | old money style (18.100), quiet luxury (1.900), old money look (880), old money outfit (880), old money kleidung (480), old money outfit damen und herren (je 260), old money marken (140) | **neu** | Ralph Lauren 1.074, Tommy Hilfiger 1.695, Hemden 514, Pullover 498 |
| 3 | **90er Jahre Outfit** (Alltag, nicht Party) | 90er jahre outfit (18.100), 90er style (3.600), 90er jahre mode (3.600), 90er outfit damen (2.900), 90er mode (1.300), 90er outfit herren (590) | `90er` (id 54) optimieren: Outfit-Abschnitte für Damen und Herren | ohne Dekaden-Filter |
| 4 | **Y2K Style** | y2k style (14.800), 2000er outfit (1.900), y2k outfit (1.600), 2000er mode (1.300), y2k kleidung (590), y2k mode (390) | `y2k` (id 53, 1.452 Wörter) optimieren: Title und Überschriften auf „Y2K Style“ | ohne Dekaden-Filter |
| 5 | **Preppy Style / Ivy Style** | preppy style (5.400), ivy style (1.000), preppy outfit (260) | **neu**, getrennt von Old Money | Ralph Lauren, Tommy Hilfiger, Polos |
| 6 | **Gorpcore** | gorpcore (5.400), geringer Wettbewerb | **neu** | The North Face 242, Patagonia 71 |
| 7 | **80er Outfit** (Alltag) | 80er outfit (5.400), 80er jahre mode (3.600), 80er mode (1.600) | `80er` (id 55) optimieren | ohne Dekaden-Filter |
| 8 | **Blokecore** | blokecore (3.600), geringer Wettbewerb | **neu** | Trikots knapp, z. B. Umbro 10 |
| 9 | **70er Jahre Mode** | 70er jahre mode (2.400), 70er mode (590), 70er outfit (590), 70er jahre stil (140) | **neu** | ohne Dekaden-Filter |

## Bewusst nicht als Guide

| Keyword | Volumen | Grund |
|---|---|---|
| baggy jeans | 49.500 | Kaufabsicht, auf Seite 1 stehen Shops. Passt eher zu einer Listing-Seite wie `/vintage/hosen/jeans` als zu einem Guide. |
| vintage kleidung | 22.200 | Hub-Keyword für die Startseite oder `/vintage`, KD 26 |
| college jacke | 12.100 | kein Bestand (Algolia findet 0 Treffer für College-, Collegejacke und Baseballjacke) |
| vintage lederjacke / pullover / hemd / jeans | 1.300 / 880 / 480 / 2.900 | Kaufabsicht, also Ziel für Kategorieseiten |
| tommy hilfiger vintage, the north face vintage | 110 / 30 | zu klein. Die Marken-Guides gibt es schon. |

## Hinweise für die Umsetzung

- Den Slider in Levi's-Guides mit `brand:"Levis"` anlegen, nicht mit `Levi's`. Vorher die Trefferzahl prüfen.
- Bei „90er jahre outfit“ und „80er outfit“ sucht ein Teil der Leute nach Party-Outfits. Unser Text richtet sich klar auf Alltagsmode mit echten Vintage-Teilen.
- Neue Guides nicht in Konkurrenz zu bestehenden schreiben: Old Money und Preppy klar trennen, Gorpcore mit den TNF- und Patagonia-Guides verlinken.

## Umsetzung

- 30.12.2026: Der Levi's-Guide (id 59) ist ausgebaut und live, mit Slider `brand:"Levis"`. Das Backup steht in `guides_59_levis_vor_relaunch`.
- 30.12.2026: Old Money Style ist neu und live. Guide id 232, Kategorie id 219 unter „Subkulturen & Styles“, URL `/ratgeber/old-money-style`. Er steht in der Sitemap, ein Titelbild fehlt noch.
- 30.12.2026: Der 90er-Guide (54) ist auf „90er Jahre Outfit“ ausgerichtet. Der Party-Abschnitt ist durch Alltag und Accessoires ersetzt, Slider für 90er-Marken in Hoodies und Jacken. Der Y2K-Guide (53) ist komplett neu geschrieben und auf „Y2K Style“ ausgerichtet, Slider für Adidas, Nike und Puma. Backups: `*_vor_keyword_update_2026-12-30`.
- 30.12.2026: Titelbilder für Levi's (31a5c9e2, Pasquale Farro), Old Money (83cc9f29, Nimble Made) und Y2K (7f394312, Dung Anh) gesetzt.
- Leer und noindex, deshalb nicht verlinken: /vintage/90s, /vintage/y2k, /vintage/2000s, /vintage/y2k/*, /vintage/sneaker/lowtops, /vintage/sneaker/running. Es gibt keinen Sneaker-Bestand. Diese URLs stehen trotzdem in der Sitemap.
- 30.12.2026: Preppy Style ist neu und live. Guide id 233, Kategorie id 220, URL `/ratgeber/preppy-style`, Titelbild 73f3703d (Lena Kudryavtseva), Slider für Tommy und RL in Polos, Hemden, Strick und Shirts.
- 31.12.2026: Link-Fix Paket 1 live (Guides 63, 75, 81, 83, 86, Städte-Guides): stone-island → stoneisland, sport/fussballtrikots → trikots, /vintage/y2k → /ratgeber/y2k; Sneaker-, Arc'teryx- und Columbia-Links zu Text. Sicherung: `guides_linkfix_batch1_vor_2026-12-31` in keyword-optimierung-backup.json. Offen: SeoFooter + RatgeberHeroSection verlinken seitenweit /vintage/sneaker und /vintage/y2k (leer, noindex).
- 31.12.2026: Link-Fix Paket 2 live (32 Was ist Vintage, 30 Second Hand, 31 Retro, 66 Hamburg, 46 Nike). Dekaden → /ratgeber/80er|90er|y2k, leere Sneaker/Sport/Workwear/Kleider/Fleece-Links zu Text; Nike: Verweissätze „Zu Basketball und NFL.“ und „Zu den Running-Sneakern und High Tops.“ gestrichen, Fleece → /vintage/oberteile/fleece/jacken. Alle 48 Ziele live geprüft (200, index). Sicherung `guides_linkfix_batch2_vor_2026-12-31`.
- 31.12.2026: Code (noch nicht deployt): SeoFooter Sneaker → 90er-Guide bzw. Hoodies, Y2K → /ratgeber/y2k; RatgeberHeroSection-Themen ohne sneaker/workwear/fleece, y2k → /ratgeber/y2k.
- Weitere leere Seiten (31.12. geprüft): asics, berghaus, diadora, dickies, dkny, ellesse, wrangler, workwear, workwear/overalls, columbia; helly-hansen = 404. Ersetzung → jeweiliger Marken-Guide /ratgeber/marken/<marke>-vintage-guide. Noch 56 Guides offen.
- 31.12.2026: Link-Fix Pakete 3–13 live, damit sind alle 81 veröffentlichten Guides bereinigt (Abschluss-Scan aus Directus: keine Links mehr auf leere, noindex- oder 404-Ziele, keine Selbstlinks). Sicherungen `guides_linkfix_batch3…13_vor_2026-12-31`. Gestrichene oder umformulierte Verweissätze: 200, 37, 47, 38, 36 (Luxury-Absatz), 43 (Overalls, Dickies-Absatz → Dickies-Guide), 44, 55 (80er-Kategorie → Windbreaker/Trainingsjacken), 209, 227, 216. Neu gefunden: `/ratgeber/vintage-shopping-<stadt>` (404) in 71, 72, 74 → `/ratgeber/vintage-shops/<stadt>`.

- 31.12.2026: „kaufen/shoppen“-Durchgang live – 25 Guides (30, 31, 32, 35, 49, 57, 62, 63, 66, 67, 71, 74, 75, 76, 81, 82, 85, 86, 88, 203–208) in Directus geändert und feldweise verifiziert; Backup `guides_kaufen_shoppen_vor_2026-12-31` in keyword-optimierung-backup.json. Bewusst belassen: weiterverkauft/Käuferschutz/Privatkäufen (30), Wiederverkaufswert (35), verkaufen/tauschen/spenden (48), „Verkauf nach Gewicht“ (67, 84). Offen: „Vintage Shopping <Stadt>“ in Titeln/SEO-Descriptions der Stadt-Guides 71–88 (Entscheidung User).
- 31.12.2026: Stadt-Guides 71–88 „Vintage Shopping“ → „Vintage Shops“ (Titel, SEO-Description, H2 in 71–74, Excerpt 81/82); „Vintage Shopping Guide: X“ → „Vintage Shops X – der Guide“. Verifiziert, Backup `guides_vintage_shopping_staedte_vor_2026-12-31`. Endscan: kein kaufen/shoppen/Shopping mehr in veröffentlichten Guides (außer gewollt 48 „verkaufen“).
