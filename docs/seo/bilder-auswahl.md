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

| Guide | Suchbegriffe | Kandidat (Link, Fotograf) | Gewählt |
|---|---|---|---|
| 80er | „80s fashion“, „retro neon outfit“, „vintage tracksuit“ | | |
| 90er | „90s streetwear“, „windbreaker“, „vintage street style“ | | |
| Carhartt | „workwear jacket“, „canvas jacket“, „chore coat“ | | |
| The North Face | „puffer jacket snow“, „down jacket street“ | | |
| Stone Island | „overshirt street style“, „utility jacket“ | | |
| Hip-Hop | „hip hop street style“, „oversized streetwear“ | | |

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
