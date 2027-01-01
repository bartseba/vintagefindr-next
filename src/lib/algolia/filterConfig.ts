import { brandFacetFilter } from './brandFacet'

/**
 * `brandValues` (from `brandFacetValues`) wins over the raw `brand` slug: the
 * slug alone misses brands indexed under another name (`ralphlauren` vs
 * `Polo Ralph Lauren`).
 */
export function buildConfigure({ brand, brandValues, tags }: { brand?: string; brandValues?: string[]; tags?: string[] }): string[][] {
  const facetFilters: string[][] = []
  if (brandValues?.length) facetFilters.push(...brandFacetFilter(brandValues))
  else if (brand) facetFilters.push([`brand:${brand}`])
  if (tags?.length) {
    facetFilters.push(tags.map((t) => `tags:"${t}"`))
  }
  return facetFilters
}

/**
 * Derives an Algolia `filters` string from URL slug segments.
 * Strips "vintage" and known brand slugs, capitalizes the rest,
 * and joins them as OR conditions on the `category` field.
 * Returns undefined when no category segments remain (e.g. brand-root pages).
 */
const SPECIAL_SLUGS = new Set(['neuester-drop', 'sale', 'new', 'alle'])

/**
 * Maps URL slugs to one or more Algolia `category` field values.
 * A slug without an entry here falls back to the slug itself as the category value.
 */
export const SLUG_CATEGORY_MAP: Record<string, string[]> = {
  'pullover': ['pullover', 'hoodie', 'sweatshirt'],
  // 'hosen': ['hosen', 'shorts', 'jeans'],
}

/**
 * Umbrella pages whose slug isn't an Algolia `category` value themselves —
 * they group several indexed categories. Applied only when the slug is the
 * page's own (last) segment: `/vintage/oberteile` lists all tops, while a
 * subpage like `/vintage/oberteile/polos` keeps filtering on its specific
 * category (segments are OR-ed, so expanding the parent there would list
 * every top on the polo page).
 */
export const LEAF_CATEGORY_GROUPS: Record<string, string[]> = {
  'oberteile': ['shirts', 'polos', 'hemden', 'hoodie', 'knitwear'],
  'outerwear': ['jacken', 'westen', 'trainingsjacken'],
}

export function buildCategoryFilter(slug: string[], brandHrefs: string[]): string | undefined {
  const brandSet = new Set(brandHrefs.map((b) => b.toLowerCase()))
  const categorySegments = slug.filter(
    (s) => s !== 'vintage' && !brandSet.has(s) && !SPECIAL_SLUGS.has(s)
  )
  if (categorySegments.length === 0) return undefined

  const lastSegment = categorySegments[categorySegments.length - 1]
  const allCategories = categorySegments.flatMap(
    (s) => SLUG_CATEGORY_MAP[s] ?? (s === lastSegment ? LEAF_CATEGORY_GROUPS[s] : undefined) ?? [s]
  )
  return allCategories.map((c) => `category:"${c}"`).join(' OR ')
}
