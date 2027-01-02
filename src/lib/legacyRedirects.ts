/**
 * Old `/vintage/*` category paths from before the navigation restructure
 * (Aug–Oct 2026, before `oberteile/` became the parent of shirts, polos,
 * hemden, fleece …). Google still crawls hundreds of them, mostly as brand ×
 * category combos like `/vintage/nike/fleece/sweatshirt` (GSC "Nicht gefunden
 * (404)", Jan 2027). Maps such a path to its current successor; the page only
 * uses this when the path would otherwise 404, so valid paths are never
 * redirected.
 *
 * Keys are the category part of the path (after an optional brand segment).
 * A value of `''` means "the brand page itself" (no category successor).
 */
const LEGACY_CATEGORY_PATHS: Record<string, string> = {
  'fleece': 'oberteile/fleece',
  'fleece/hoodies': 'oberteile/fleece/hoodies',
  'fleece/jacken': 'oberteile/fleece/jacken',
  'fleece/sweatshirt': 'oberteile/fleece/sweatshirt',
  'pullover/hoodies': 'oberteile/hoodie',
  'hoodies': 'oberteile/hoodie',
  'polos': 'oberteile/polos',
  'polos/sport': 'oberteile/polos',
  'polos/strick': 'oberteile/polos',
  'polos/casual': 'oberteile/polos',
  'oberteile/polos/sport': 'oberteile/polos',
  'oberteile/polos/strick': 'oberteile/polos',
  'oberteile/polos/casual': 'oberteile/polos',
  'shirts': 'oberteile/shirts',
  'shirts/t-shirt': 'oberteile/shirts',
  'shirts/longsleeves': 'oberteile/longsleeves',
  'oberteile/shirts/longsleeves': 'oberteile/longsleeves',
  'hemden': 'oberteile/hemden',
  'hemden/jacken': 'oberteile/hemden/jacken',
  'hemden/oversized': 'oberteile/oversized',
  'oversized': 'oberteile/oversized',
  'hemden/strick': 'oberteile/hemden',
  'oberteile/hemden/strick': 'oberteile/hemden',
  'sport/fussballtrikots': 'trikots',
  'fussballtrikots': 'trikots',
  'workwear/cargo': 'workwear/hosen',
  'hosen/workwear': 'workwear/hosen',
  'westen': 'jacken/westen',
  'new-drop': 'neuester-drop',
  // No brand × `oberteile` template exists; the brand page is the closest.
  'oberteile': '',
  'schuhe': '',
}

/**
 * The current path for an old `/vintage/*` slug, or null when there is no
 * known successor (then the 404 stays). Tries the whole slug as a category
 * path first (`/vintage/hemden`), then with the first segment as the brand
 * (`/vintage/nike/hemden`).
 */
export function legacyVintagePath(slug: string[]): string | null {
  const parts = slug.map((s) => s.toLowerCase()).filter(Boolean)
  if (parts.length === 0) return null

  const whole = LEGACY_CATEGORY_PATHS[parts.join('/')]
  if (whole) return `/vintage/${whole}`

  if (parts.length < 2) return null
  // Old brand URLs of the form /vintage/brands/<brand>
  if (parts[0] === 'brands' && parts.length === 2) return `/vintage/${parts[1]}`
  const [brand, ...rest] = parts
  const target = LEGACY_CATEGORY_PATHS[rest.join('/')]
  if (target === undefined) return null
  return target ? `/vintage/${brand}/${target}` : `/vintage/${brand}`
}
