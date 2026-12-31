# Bilder für die Ratgeber-Guides

Der Plan dazu: Produkt-Slider, Titelbilder von Unsplash/Pexels und Erklärbilder im Text.

## 1. Produkt-Slider (Directus-Felder `product_query`, `product_slider_title`, `product_link`)

| Guide (id) | product_query | Treffer (29.12.2026) | Status |
|---|---|---|---|
| Carhartt (43) | `brand:"Carhartt"` | 176 | gesetzt |
| The North Face (41) | `brand:"The North Face"` | 242 | gesetzt |
| Stone Island (36) | `brand:"Stone Island"` | 20 | gesetzt |
| 80er (55), 90er (54) | ? | – | offen: `vintage_styles:"80s"` liefert 0 Treffer, Dekaden-Filter noch klären |
| Hip-Hop (200) | ? | – | offen: z. B. `brand:"Tommy Hilfiger"` (1.695), Karl Kani/FUBU haben 0 |

Ebenfalls gesetzt (29.12.2026): Adidas 959, Nike 743, Puma 394, Vans 72, Patagonia 71, Champion 45, Reebok 41, New Balance 39, Fila 20, Umbro 10. Polo Sport zeigt `brand:"Polo Ralph Lauren"` (1.074) und verlinkt auf /vintage/ralphlauren. Vor dem Eintragen immer die Trefferzahl prüfen. Ohne Treffer blendet die Seite den Block aus.

## 2. Titelbilder (Stockfotos, nur die Gratis-Lizenz)

Regeln:
- Unsplash-Lizenz oder Pexels-Lizenz, **kein Unsplash+**.
- Kein Markenlogo im Fokus.
- Querformat, mindestens 1600 × 900 px, als JPG hochladen.
- Directus-Feld `hero_image_credit`: „Foto: Name / Unsplash“.
- Directus-Feld `hero_image_alt`: beschreibt, was auf dem Bild zu sehen ist.

**Status 30.12.2026: Alle 16 Favoriten sind in Directus importiert (2400 px, JPG) und als `hero_image` mit Alt-Text und Credit eingetragen. Beim Vans-Guide war vorher `b132ab4f-8a5a-4f1b-bb43-b890f922af97` gesetzt.**

Kandidaten vom 29.12.2026 (Unsplash, Filter „Free“, Querformat). Laut Seitentitel ist jedes Bild ein „Free Photo“, also kein Unsplash+. Übersicht: `docs/seo/bilder-kandidaten-uebersicht.jpg`, die Nummern beziehen sich auf diese Übersicht. Vor dem Download Lizenz und Auflösung auf der Fotoseite nochmals prüfen.

| Guide | Favorit (Nr.) | Alternative | Hinweis |
|---|---|---|---|
| 80er | [Zwei Frauen in Windbreakern](https://unsplash.com/photos/xj_HFnpjg0w), Armen Aydinyan (0) | [Kassetten](https://unsplash.com/photos/nAnrQEpqddM) (2) | Shell-Suit-Look passt gut |
| 90er | [Bunte Windbreaker auf Leinen](https://unsplash.com/photos/12P0_rzSNpM), David Dvořáček (5) | [Gruppe in Streetwear](https://unsplash.com/photos/ibpUbF0r5iw), Julian Tong (4) | Favorit ohne Personen und Logos |
| Hip-Hop | [Vier Personen in Streetwear](https://unsplash.com/photos/WaTX4_2fD9k), Someofakind® (8) | [Graffiti „Hip Hop“](https://unsplash.com/photos/Qcl98B8Bk3I), Ben Wiens (6) | |
| Carhartt | [Graues Hemd über orangem Shirt](https://unsplash.com/photos/_F9ppm4ny7s), Zoe (10) | [Kleidung an Backsteinwand](https://unsplash.com/photos/m_W7vycDWtM), Antonella Vilardo (11) | schwach, kein Canvas-Workwear-Treffer; besser eigenes Foto |
| The North Face | [Mann in Pufferjacke](https://unsplash.com/photos/HK2uRwKINu0), FitNish Media (12) | [Rote Jacke im Schnee](https://unsplash.com/photos/C-Orc1XkkWA), awar kurdish (14) | |
| Stone Island | [Camouflage-Jacke](https://unsplash.com/photos/Oy-tmec8GnU), Babak Eshaghian (15) | [Lederjacke in London](https://unsplash.com/photos/o9yT-NdVHcQ), Imani Bahati (16) | kein Badge sichtbar, nur Stimmung |
| Adidas | [Mann im Trainingsanzug auf Autowrack](https://unsplash.com/photos/DIPunGVnXZw), Batuhan Doğan (18) | – | Nr. 19 zeigt Sergio Tacchini, nicht nutzen |
| Nike | [Bunter Windbreaker (Detail)](https://unsplash.com/photos/T8HVD4wK_rw), Liana S (20) | – | |
| Puma | [Braune Wildleder-Sneaker](https://unsplash.com/photos/-5F1mGQHh3M), Maxim Tolchinskiy (22) | – | Nr. 23 hat drei Streifen (Adidas), nicht nutzen |
| Vans | [Vans Sk8-Hi beim Skaten](https://unsplash.com/photos/dii63f3gETw), Meatball Overexposure (24) | [Skateboard vor Publikum](https://unsplash.com/photos/M4C5tzTeFmE) (25) | |
| Patagonia | [Frau in Fleecejacke draußen](https://unsplash.com/photos/zZd4Dx9dO90), Konrad Nowacki (26) | [Graues Patagonia-Fleece (Detail)](https://unsplash.com/photos/eK3Mptv3zkI), Hazel J (27) | Alternative zeigt das Logo |
| Champion | [Beiger Hoodie auf der Straße](https://unsplash.com/photos/IGrpkZBFiHU), Redicul Pict (29) | [Grüner Hoodie](https://unsplash.com/photos/4vTHnY5VnR8) (28) | |
| Reebok | [Weiße Sneaker im Auto](https://unsplash.com/photos/tpUdwgqbGSA), Boitumelo (31) | – | Nr. 30 sieht nach Adidas Stan Smith aus, nicht nutzen; schwach |
| New Balance | [New Balance auf Holzplanken](https://unsplash.com/photos/lRHs_fdT1Kg), Mike Cox (32) | – | |
| Fila | [Tennisspielerin, schwarz-weiß](https://unsplash.com/photos/eQuMbR-0mco), Jim Sung (34) | [Schläger und Bälle](https://unsplash.com/photos/OArzVT7Xt_E), Swanky Fella (35) | |
| Umbro | [Trikot mit Marmormuster am Zaun](https://unsplash.com/photos/r8FU0NO3kvY), Jakub Čihák (36) | – | Nr. 37 zeigt Man United/Adidas, nicht nutzen |

## 3. Erklärbilder im Text: Foto-Wunschliste

Hierfür eigene Fotos echter Teile oder Fotos von Partner-Shops, nur mit schriftlicher Erlaubnis. Keine KI-Bilder. Die Stellen sind in `docs/seo/entwuerfe/*.html` als `<!-- BILD: … -->` markiert.

- Stone Island: Badge Vorder- und Rückseite mit Knöpfen; Badge-Varianten Mainline, Shadow, Ghost
- The North Face: Innenetiketten verschiedener Jahrzehnte; Denali mit Nylon-Einsätzen
- Carhartt: Logo-Patch und Innenetikett alt vs. neu; Detroit Jacket mit Blanket-Futter

Einbau im Directus-body:
```html
<figure>
  <img src="https://vintagefindr-cms.b-cdn.net/<file-id>.jpg?class=blockimage" alt="…" width="1600" height="1067" loading="lazy">
  <figcaption>Bildunterschrift · Foto: …</figcaption>
</figure>
```
