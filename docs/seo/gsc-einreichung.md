# Phase 1.5: Ratgeber-Guides in der Search Console einreichen

Stand: 21.12.2026, Index-Status per URL-Prüfung (Search Console API) abgefragt.

**Vorgehen:** Search Console → oben URL einfügen → „Indexierung beantragen“. Google erlaubt nur etwa 10 Anträge pro Tag, deshalb auf zwei Tage verteilt.

Bereits indexiert, nicht einreichen: `/ratgeber`, `/ratgeber/labels-tags-datieren`, `/ratgeber/was-ist-second-hand`, `/ratgeber/tommy-hilfiger-vintage-guide`.

## Tag 1 – Google noch unbekannt oder neu zusammengelegt

| ✓ | URL | Status heute | Ziel-Keyword (Volumen/Monat) |
|---|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/90er | nicht bekannt | 90er jahre outfit (18.100) |
| [ ] | https://vintagefindr.de/ratgeber/y2k | nicht bekannt | y2k style (14.800) |
| [ ] | https://vintagefindr.de/ratgeber/faelschungen-erkennen | nicht bekannt | ralph lauren / lacoste fake erkennen |
| [ ] | https://vintagefindr.de/ratgeber/pflege-reparieren | nicht bekannt (neuer Slug) | vintage kleidung waschen |
| [ ] | https://vintagefindr.de/ratgeber/groessen-masse | nicht bekannt | vintage größen |
| [ ] | https://vintagefindr.de/ratgeber/nachhaltigkeit-vintage | nicht bekannt | nachhaltige mode vintage |
| [ ] | https://vintagefindr.de/ratgeber/levis-501-505-guide | gecrawlt, nicht indexiert | levis 501 90er (2.400) |
| [ ] | https://vintagefindr.de/ratgeber/marken/adidas-vintage-guide | nicht bekannt | adidas vintage |
| [ ] | https://vintagefindr.de/ratgeber/marken/nike-vintage-guide | nicht bekannt | nike vintage |
| [ ] | https://vintagefindr.de/ratgeber/marken/patagonia-vintage-guide | nicht bekannt | patagonia synchilla (1.000) |

## Tag 2 – gecrawlt, aber nicht indexiert

| ✓ | URL | Letzter Crawl | Ziel-Keyword (Volumen/Monat) |
|---|---|---|---|
| [ ] | https://vintagefindr.de/ratgeber/80er | 13.06.2026 | 80er jahre outfit (22.200) |
| [ ] | https://vintagefindr.de/ratgeber/was-ist-vintage | 01.11.2026 | vintage bedeutung (1.600) |
| [ ] | https://vintagefindr.de/ratgeber/was-ist-retro | 01.08.2026 | retro bedeutung (480) |
| [ ] | https://vintagefindr.de/ratgeber/recycling-upcycling | 09.10.2026 | upcycling kleidung (880) |
| [ ] | https://vintagefindr.de/ratgeber/carhartt-vintage-guide | 16.08.2026 | carhartt detroit jacket (6.600) |
| [ ] | https://vintagefindr.de/ratgeber/marken/the-north-face-vintage-guide | 27.09.2026 | the north face nuptse (880) |
| [ ] | https://vintagefindr.de/ratgeber/marken/stone-island-vintage-guide | 20.08.2026 | stone island badge (720) |
| [ ] | https://vintagefindr.de/ratgeber/hip-hop-vintage-guide | 22.08.2026 | hip hop outfit (1.300) |
| [ ] | https://vintagefindr.de/ratgeber/skate-vintage-guide | 23.09.2026 | skater style (880) |
| [ ] | https://vintagefindr.de/ratgeber/klassiker/vintage-polos-guide | 25.09.2026 | vintage polo |

Optional, falls an Tag 2 noch Kontingent übrig ist: https://vintagefindr.de/ratgeber/trikots (gecrawlt, nicht indexiert; „retro trikots“ hat vor allem Kaufabsicht).

## Tag 3 – Shop-Seiten (Marken-Fix und Keyword-Optimierung vom 22.12.2026)

Diese Seiten zeigen seit dem Marken-Fix Produkte oder haben neue Texte. Status laut `inspect_urls` am 22.12.:

| ✓ | URL | Status | Ziel-Keyword (Volumen/Monat) |
|---|---|---|---|
| [ ] | https://vintagefindr.de/vintage/ralphlauren/oberteile/polos | nicht bekannt | vintage ralph lauren polo (1.600) |
| [ ] | https://vintagefindr.de/vintage/tommy-hilfiger | nicht bekannt | tommy hilfiger vintage |
| [ ] | https://vintagefindr.de/vintage/tommy-hilfiger/oberteile/polos | nicht bekannt | tommy hilfiger polo vintage |
| [ ] | https://vintagefindr.de/vintage/thenorthface/jacken | 5xx (Crawl 15.10.) | vintage north face jacket |
| [ ] | https://vintagefindr.de/vintage/nike/pullover | gecrawlt, nicht indexiert | nike vintage sweatshirt (1.300) |
| [ ] | https://vintagefindr.de/vintage/adidas/pullover | gecrawlt, nicht indexiert | adidas retro pullover (1.900) |
| [ ] | https://vintagefindr.de/vintage/ralphlauren | indexiert, nur neu crawlen lassen | ralph lauren vintage |
| [ ] | https://vintagefindr.de/vintage/nike | indexiert, nur neu crawlen lassen | nike vintage sweatshirt |

## Danach

- Nach 2–4 Wochen den Status erneut prüfen. Ziel laut Plan: ≥ 30 indexierte Guides nach 4 Wochen.
- Bleiben Seiten aus Tag 2 auf „Gecrawlt – zurzeit nicht indexiert“, liegt es am Inhalt, nicht an der Technik. Dann den Text überarbeiten (Phase 2) und erneut einreichen. Das gilt vor allem für 80er und 90er.
