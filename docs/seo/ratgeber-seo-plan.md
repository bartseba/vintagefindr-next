# SEO-Plan Ratgeber – Ziel: 5.000 Besucher pro Monat

Stand: 21.12.2026 · Markt: Deutschland, Deutsch · Quellen: Google Search Console (über OpenSEO), OpenSEO-Keyworddaten (DataForSEO), Google-Live-SERPs, Directus, Live-Seite

---

## 1. Ausgangslage

| Kennzahl | Wert |
|---|---|
| Veröffentlichte Ratgeber-Artikel (Directus `guides`) | 85 |
| Ratgeber-URLs in der Sitemap | 94 |
| Impressionen Ratgeber, 18.09.–18.12.2026 | **38** |
| Klicks Ratgeber, gleicher Zeitraum | **1** |
| Klicks ganze Website, gleicher Zeitraum | ca. 20 (≈ 7 pro Monat) |
| Stichprobe Indexierung (10 Ratgeber-URLs) | **1 indexiert** (nur `/ratgeber`), 5 „gecrawlt – zurzeit nicht indexiert“, 4 „Google unbekannt“ |

**Kernaussage:** Der Ratgeber hat kein Keyword-Problem, sondern ein **Indexierungs- und Qualitätsproblem**. Solange Google die Artikel nicht aufnimmt, bringt kein Keyword Besucher. Phase 1 muss das lösen, bevor neue Artikel geschrieben werden.

### Gefundene Ursachen

1. **Interne Links zeigen auf Nicht-Kanonische URLs.** Die Ratgeber-Übersicht und die Themen-Navigation (`CategoryTreeNode.tsx`, `RatgeberTopicGrid.tsx`) verlinken z. B. auf `/ratgeber/dekaden/90er`, `/ratgeber/grundlagen/was-ist-vintage`, `/ratgeber/shopping/faelschungen-erkennen`. Diese Seiten liefern 200 und haben als Canonical die kurze URL (`/ratgeber/90er`). Die kanonische URL selbst wird intern praktisch nicht verlinkt → Google kennt sie oft gar nicht („unknown to Google“).
2. **Dünne, schablonenhafte Inhalte.** Beispiel Stuttgart: 208 Wörter Hauptinhalt, Shops ohne Adresse; 28 % identische 8-Wort-Folgen mit dem Köln-Guide. Google nimmt solche Seiten bei einer jungen Domain bewusst nicht auf („gecrawlt – zurzeit nicht indexiert“).
3. **Viele überlappende Artikel** (Kannibalisierung): 4× Nachhaltigkeit, 2× Größen, 2× Pflege/Waschen, 2000er + Y2K, „Vintage erkennen“ + „Authentizität“ + „Labels datieren“ + „Fälschungen erkennen“.
4. **Keine Links von den Shop-Seiten in den Ratgeber.** `/vintage/levis`, `/vintage/adidas`, `/vintage/jacken` verlinken nur `/ratgeber` (Navigation), nicht den passenden Marken-Guide.
5. **`?modal=login`-Links** werden gecrawlt (Google meldet `/ratgeber/pflege-reperieren?modal=login` als verweisende URL) und verschwenden Crawl-Budget.
6. **Geringe Domain-Autorität.** In den SERPs stehen etablierte Seiten (C&A, P&C, GQ, rausgegangen.de). Ohne Backlinks sind Top-Positionen bei großen Keywords unrealistisch.

---

## 2. Keyword-Cluster (Suchvolumen pro Monat, Deutschland)

Hinweis: Die Keyword-Schwierigkeit (KD) wird für fast alle deutschen Keywords mit 0 angegeben und ist nicht verlässlich. Die Einschätzung „Wettbewerb“ basiert deshalb auf den Live-Suchergebnissen (Seite 1).

### A. Städte-Guides – beste Chance, sofort angehen

Seite 1 besteht aus redaktionellen Listen (rausgegangen.de, werkenntdenbesten.de, lift-online.de, mitvergnuegen.com, visitberlin.de) plus Local Pack. Gut erreichbar mit echten, geprüften Shop-Infos.

| Keyword | Volumen | Zielseite | Status |
|---|---|---|---|
| second hand laden stuttgart | 4.400 | `/ratgeber/vintage-shops/stuttgart` | vorhanden, sehr dünn |
| vintage stuttgart | 260 | dieselbe | |
| second hand laden dortmund | 2.900 | `/ratgeber/vintage-shops/dortmund` | vorhanden |
| vintage shop berlin | 1.600 | `/ratgeber/vintage-shops/berlin` | vorhanden |
| größter second hand-laden berlin | 390 | dieselbe | |
| second hand laden hamburg / vintage shops hamburg | 880 + 320 | `/ratgeber/vintage-shops/hamburg` | vorhanden |
| second hand laden köln / vintage laden köln / vintage shop köln | 720 + 480 + 140 | `/ratgeber/vintage-shops/koeln` | vorhanden, bereits überarbeitet |
| second hand-laden frankfurt | 590 | `/ratgeber/vintage-shops/frankfurt-am-main` | vorhanden |
| vintage münchen | 590 | `/ratgeber/vintage-shops/muenchen` | vorhanden |
| second hand laden münster | 480 | `/ratgeber/vintage-shops/muenster` | vorhanden |
| second hand laden düsseldorf | 480 | `/ratgeber/vintage-shops/duesseldorf` | vorhanden |
| second hand laden nürnberg (2 Varianten) | 780 | `/ratgeber/vintage-shops/nuernberg` | vorhanden |
| second hand laden hannover / bonn / bremen | 320 / 320 / 260 | vorhandene Guides | |
| vintage leipzig | 210 | `/ratgeber/vintage-shops/leipzig` | vorhanden |
| second hand laden mainz / freiburg / heidelberg / würzburg / ulm | 320 / 320 / 260 / 260 / 260 | **neu** | fehlt |
| **Summe Städte** | **≈ 17.000** | | |

### B. Jahrzehnt-Mode & Outfits – größtes Volumen, saisonal (Karneval, Mottopartys)

Seite 1: Amazon, Kostümshops, Otto, Pinterest, aber auch redaktionelle Guides (GQ #6, C&A #4, P&C #6, vintageberlin.de #10). Winkel für VintageFindr: **„original“ statt Kostüm** – echte Vintage-Teile aus der Zeit.

| Keyword | Volumen | Zielseite |
|---|---|---|
| 80er jahre outfit | 22.200 | `/ratgeber/80er` (überarbeiten) |
| 80er jahre outfit männer / 80er outfit damen | 3.600 / 1.600 | dieselbe |
| 80er jahre mode original damen / original 80er jahre outfit | 1.900 / 1.000 | dieselbe |
| 80s outfit / 80er mode | 5.400 / 1.600 | dieselbe |
| 90er jahre outfit / 90er outfit | 18.100 / 12.100 | `/ratgeber/90er` (überarbeiten) |
| 90er outfit party / mottoparty 90er jahre outfit / 90er jahre outfit damen / männer | 3.600 / 1.600 / 3.600 / 2.400 | dieselbe |
| 90er jahre mode / 90er mode | 3.600 / 1.300 | dieselbe |
| 70er jahre outfit / 70er jahre outfit frauen / original 70er jahre mode damen | 8.100 / 1.600 / 1.300 | **neu** `/ratgeber/70er` |
| y2k style / y2k bedeutung / y2k outfit(s) | 14.800 / 2.900 / 3.200 | `/ratgeber/y2k` (mit `/ratgeber/2000er` zusammenlegen) |
| 2000er outfit / 2000er mode | 1.900 / 1.300 | dieselbe |
| **Summe Jahrzehnte** | **≈ 120.000** | |

### C. Levi's – passt zum größten Bestand (1.679 Levi's-Produkte)

| Keyword | Volumen | Zielseite |
|---|---|---|
| levis 501 90er / levis 501 90s | 2.400 / 2.400 | `/ratgeber/levis-501-505-guide` (überarbeiten) |
| vintage jeans levis 501 / levis vintage 501 | 880 / 880 | dieselbe |
| levis 501 vs 505 | 260 | dieselbe (SERP: nur Foren/YouTube/Englisch → gut erreichbar) |
| levis red tab | 480 | dieselbe |
| levis größentabelle / damen / jeans | 1.600 / 590 / 480 | **neu** `/ratgeber/levis-groessentabelle` |
| w32 l32 welche größe | 140 | dieselbe |
| **Summe Levi's** | **≈ 10.000** | |

`levis 501` (33.100) und `levis 505` (3.600) sind Kauf-Suchen – dafür ist die Shop-Seite `/vintage/levis/hosen/jeans` zuständig, nicht der Ratgeber.

### D. Stil-Trends – passt zum Bestand (Polo Ralph Lauren 1.074, Tommy Hilfiger 1.695, The North Face 242)

| Keyword | Volumen | Zielseite | Wettbewerb |
|---|---|---|---|
| old money style | 18.100 | **neu** „Old Money Style mit Vintage & Second Hand“ | hoch (C&A, P&C, Breuninger) |
| gorpcore | 5.400 | **neu** „Gorpcore Vintage“ | hoch (solebox, P&C, GQ) |
| blokecore | 3.600 | **neu**, oder in `/ratgeber/trikots` | mittel |
| hip hop outfit / 90er hip hop outfit | 1.300 / 140 | `/ratgeber/hip-hop-vintage-guide` | |
| skater style / skater outfit | 880 / 390 | `/ratgeber/skate-vintage-guide` | |
| vintage trikots / retro trikots | 3.600 / 14.800 | `/ratgeber/trikots` (Kaufabsicht, nur Teilerfolg erwartbar) | |
| **Summe** | **≈ 48.000** | | |

`casuals style` (18.100) passt nicht: Die SERP meint den Dresscode „casual“, nicht die Fußball-Subkultur.

### E. Marken-Wissen

| Keyword | Volumen | Zielseite |
|---|---|---|
| carhartt detroit jacket | 6.600 | `/ratgeber/carhartt-vintage-guide` (Abschnitt ausbauen) |
| patagonia synchilla | 1.000 | `/ratgeber/marken/patagonia-vintage-guide` |
| the north face nuptse | 880 | `/ratgeber/marken/the-north-face-vintage-guide` |
| stone island badge / stone island fake erkennen | 720 / 170 | `/ratgeber/marken/stone-island-vintage-guide` |
| ralph lauren fake erkennen / lacoste fake erkennen | 590 / 110 | `/ratgeber/faelschungen-erkennen` (Marken-Abschnitte) |

### F. Grundlagen

| Keyword | Volumen | Zielseite |
|---|---|---|
| vintage bedeutung / was ist vintage | 1.600 / 880 | `/ratgeber/was-ist-vintage` |
| retro bedeutung / was ist retro | 480 / 390 | `/ratgeber/was-ist-retro` |
| upcycling kleidung / kleidung reparieren | 880 / 210 | `/ratgeber/recycling-upcycling` |

Nicht verfolgen: `vintage kleidung` (22.200, Kaufabsicht → Shop-Seite), `second hand laden` (9.900, Local Pack), `nachhaltige mode` (KD 42, große Medien), `kleidung verkaufen` (Vinted/Momox).

---

## 3. Rechnung: Wie kommen 5.000 Besucher zustande?

Angenommene Klickrate je Position (mit KI-Übersichten): Platz 1 ≈ 25 %, Platz 2–3 ≈ 12 %, Platz 4–5 ≈ 6 %, Platz 6–10 ≈ 2 %.

| Cluster | Volumen | Realistische Position nach 12 Monaten | Besucher/Monat |
|---|---|---|---|
| A. Städte | ≈ 17.000 | Top 3 bei der Hälfte, Top 10 beim Rest | 1.000–1.500 |
| B. Jahrzehnte | ≈ 120.000 | Top 3 bei Long-Tail („original 80er“), 5–10 bei den großen | 1.500–2.500 (Spitzen im Januar/Februar) |
| C. Levi's | ≈ 10.000 | Top 3–5 | 500–800 |
| D. Stil-Trends | ≈ 48.000 | 5–10 | 700–1.200 |
| E. Marken | ≈ 10.000 | Top 5 | 300–600 |
| F. Grundlagen | ≈ 4.500 | 5–10 | 100–300 |
| **Summe** | **≈ 210.000** | | **≈ 4.100–7.100** |

**Ehrliche Einschätzung:** 5.000 Besucher pro Monat aus dem Ratgeber sind in 12 Monaten möglich, aber nur, wenn (1) die Indexierung gelöst wird, (2) die Inhalte deutlich besser werden als die heutigen Schablonen und (3) Backlinks dazukommen. Heute liegt die ganze Website bei ≈ 7 Klicks pro Monat. Ohne Phase 1 bleibt das Ziel unerreichbar.

---

## 4. Fahrplan

### Phase 1 – Fundament (Woche 1–4): Indexierung reparieren

| # | Maßnahme | Aufwand | Erfolgskontrolle |
|---|---|---|---|
| 1.1 | Interne Ratgeber-Links auf die kanonische URL umstellen (Übersicht, `CategoryTreeNode`, `RatgeberTopicGrid`, Breadcrumbs). Nicht-kanonische Varianten (`/ratgeber/dekaden/90er` usw.) per 301 auf die kanonische URL umleiten. | Code, ½–1 Tag | Live: Kein `href` auf Varianten mehr; Varianten liefern 301 |
| 1.2 | `?modal=login` als Button statt Link umsetzen (oder `rel="nofollow"`). | Code, 1–2 h | Keine `href="?modal=…"` mehr im HTML |
| 1.3 | Überlappende Artikel zusammenlegen, alte URLs per 301 umleiten: Nachhaltigkeit 4→1, Größen 2→1, Pflege/Waschen 2→1, 2000er+Y2K→1, Erkennen/Authentizität/Labels→1. Ergebnis: ≈ 75 statt 85 Artikel, jeder mit klarem Keyword. | Directus + Redirects, 2–3 Tage | Keine zwei Artikel mehr für dasselbe Keyword |
| 1.4 | Shop-Seiten → Ratgeber verlinken: Marken-Seite → Marken-Guide, `/vintage/levis` → Levi's-Guide, Jahrzehnt-Seiten (`/vintage/90s`) → Jahrzehnt-Guide. | Directus/Code, 1 Tag | Jeder Guide hat ≥ 3 interne Links von indexierten Seiten |
| 1.5 | In der Search Console die 20 wichtigsten Guides zur Indexierung einreichen. | 1 h | Index-Status nach 2–4 Wochen per URL-Prüfung |

**Frühindikator:** Anzahl indexierter Ratgeber-URLs (heute ≈ 1 von 10 in der Stichprobe). Ziel nach 4 Wochen: ≥ 30.
**Gescheitert, wenn:** Nach 6 Wochen weiterhin < 15 Guides indexiert → dann liegt es an der Inhaltsqualität, nicht an der Technik; Phase 2 vorziehen und Artikel ohne Mehrwert auf `noindex` setzen.

### Phase 2 – Inhalte mit Wirkung (Woche 3–12)

Reihenfolge nach Volumen × Machbarkeit. Jeder Artikel: eigener Mehrwert (geprüfte Fakten, echte Fotos aus dem Bestand), interne Links zu passenden Shop-Seiten, Autor mit Profil.

| Prio | Artikel | Ziel-Keyword(s) | Typ | Termin |
|---|---|---|---|---|
| 1 | Stuttgart Vintage & Second Hand | second hand laden stuttgart (4.400) | Überarbeitung: Shops vor Ort prüfen, Adressen, Öffnungszeiten, Karte | KW 2 |
| 2 | 80er Jahre Outfit – Original statt Kostüm | 80er jahre outfit (22.200) + original-Varianten | Überarbeitung | KW 2 (vor Karneval) |
| 3 | 90er Jahre Outfit – Original statt Kostüm | 90er jahre outfit (18.100), 90er outfit (12.100) | Überarbeitung | KW 3 (vor Karneval) |
| 4 | Dortmund | second hand laden dortmund (2.900) | Überarbeitung | KW 4 |
| 5 | Berlin | vintage shop berlin (1.600) | Überarbeitung | KW 4 |
| 6 | Y2K Style (inkl. 2000er) | y2k style (14.800), y2k bedeutung (2.900) | Zusammenlegung | KW 5 |
| 7 | Levi's 501 – 90er-Modelle erkennen & 501 vs 505 | levis 501 90er (4.800) | Überarbeitung | KW 6 |
| 8 | Levi's Größentabelle | levis größentabelle (2.700) | Neu | KW 6 |
| 9 | 70er Jahre Outfit | 70er jahre outfit (8.100) | Neu | KW 7 |
| 10 | Old Money Style mit Vintage | old money style (18.100) | Neu | KW 8 |
| 11 | Hamburg, Köln, Frankfurt, München, Düsseldorf, Nürnberg, Münster | je 300–1.200 | Überarbeitung | KW 8–11 |
| 12 | Gorpcore Vintage | gorpcore (5.400) | Neu | KW 10 |
| 13 | Carhartt Detroit Jacket (im Carhartt-Guide) | carhartt detroit jacket (6.600) | Ausbau | KW 11 |
| 14 | Neue Städte: Mainz, Freiburg, Heidelberg, Würzburg, Ulm | je 260–320 | Neu, nur mit geprüften Shops | KW 12+ |

**Wichtig bei den Städte-Guides:** Nur Shops nennen, die nachweislich existieren (Adresse, Öffnungszeiten, Stand-Datum). Im Stuttgart-Guide stehen derzeit Shops ohne Adresse – das unbedingt prüfen, bevor weitere Seiten veröffentlicht werden.

**Saison:** Die Outfit-Suchen (80er/90er) steigen vor Karneval und Mottopartys stark an. Artikel 2 und 3 sollten bis Mitte Januar live und indexiert sein; der volle Effekt kommt realistisch erst zur nächsten Saison.

### Phase 3 – Autorität aufbauen (Monat 3–6)

| Maßnahme | Warum |
|---|---|
| **Shops aus den Städte-Guides anschreiben** (≈ 90 Shops in 18 Städten) und ein „Empfohlen von VintageFindr“-Badge anbieten | Lokale, thematisch passende Backlinks; einfachster Weg zu Autorität |
| **Partner-Shops** (Shopify-Anbindung) bitten, VintageFindr auf ihrer Seite zu verlinken | Bestehende Beziehung, thematisch passend |
| Städte-Guides auf Reddit (r/stuttgart, r/berlin …) und in lokalen Blogs teilen | Reddit steht selbst auf Seite 1 bei „second hand laden stuttgart“ |
| Levi's-Größentabelle und 501-Datierung als eigenständig zitierbare Ressource gestalten (Tabellen, Fotos der Labels) | Wird in Foren verlinkt („Wie alt ist meine 501?“) |

**Frühindikator:** Verweisende Domains (Ziel: +20 in 3 Monaten).

### Phase 4 – Ausbauen & aufräumen (Monat 7–12)

- Artikel mit Impressionen auf Position 5–20 gezielt nachschärfen (Search Console: Position 5–20, ≥ 50 Impressionen).
- Artikel, die nach 6 Monaten indexiert sind, aber 0 Impressionen haben, zusammenlegen oder auf `noindex` setzen (betrifft vermutlich Marken ohne Bestand: Mammut, Berghaus, Salomon, DKNY, Nautica …).
- Weitere Städte nur dort, wo Suchvolumen ≥ 200 und echte Shops recherchiert sind.

---

## 5. Ziele & Messung

| Kennzahl | Heute | 3 Monate | 6 Monate | 12 Monate |
|---|---|---|---|---|
| Indexierte Ratgeber-URLs | ≈ 10 % (Stichprobe) | ≥ 40 | ≥ 60 | ≥ 70 |
| Impressionen Ratgeber / Monat | ≈ 13 | 10.000 | 60.000 | 200.000 |
| Klicks Ratgeber / Monat | < 1 | 200–400 | 1.500–2.500 | 4.000–7.000 |
| Keywords in Top 10 | 0 | 15 | 60 | 150 |
| Verweisende Domains | — | +10 | +25 | +50 |

Monatlich prüfen in der Search Console: Leistung gefiltert auf Seite enthält `/ratgeber`, plus URL-Prüfung der 20 Prio-Artikel.

---

## 6. Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Google stuft die Domain als dünn ein, auch nach technischem Fix | Weniger, bessere Artikel; schwache Artikel zusammenlegen oder `noindex` |
| Falsche Shop-Angaben in Städte-Guides schaden Vertrauen | Jeden Shop vor Veröffentlichung prüfen, „Stand“-Datum angeben |
| Outfit-Suchen sind kostümlastig | Klarer „original statt Kostüm“-Winkel, Verlinkung auf echte Vintage-Teile |
| KI-Übersichten nehmen Klicks weg | Eigene Daten/Fotos/Tabellen bieten, die sich nicht zusammenfassen lassen |
