import { brandFacetFilter, brandFilterString, combineFilters } from './brandFacet'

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

/** The slug's category segments: without "vintage", brand slugs and special slugs. */
export function categorySegmentsOf(slug: string[], brandHrefs: string[]): string[] {
  const brandSet = new Set(brandHrefs.map((b) => b.toLowerCase()))
  return slug.filter((s) => s !== 'vintage' && !brandSet.has(s) && !SPECIAL_SLUGS.has(s))
}

/**
 * `/vintage/<category path>` of a page, without brand segments — the
 * `category_pages` nav href whose filter config (`ListingFilterConfig`)
 * applies, also for brand × category pages (`/vintage/nike/hosen/jeans` →
 * `/vintage/hosen/jeans`). `undefined` when there are no category segments.
 */
export function categoryHrefOf(slug: string[], brandHrefs: string[]): string | undefined {
  const segments = categorySegmentsOf(slug, brandHrefs)
  return segments.length ? `/vintage/${segments.join('/')}` : undefined
}

/** Per-page filter overrides maintained in Directus (`category_pages.filter_*`). */
export interface ListingFilterConfig {
  categories?: string[] | null
  brands?: string[] | null
  query?: string | null
}

export interface ListingFilter {
  /** Algolia `filters` string; `undefined` = no restriction. */
  filter?: string
  /** Fixed text query prepended to every search (see `withFixedQuery`). */
  query?: string
}

/**
 * Never matches any product: the category value can't exist in the index
 * (contains a slash). Used for subpages nobody configured yet.
 */
const NO_MATCH_PREFIX = 'unconfigured:'

const quote = (value: string) => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

/**
 * What a `/vintage/*` listing shows, in this order:
 * 1. Directus config (`category_pages.filter_*`) if any field is set — exactly that.
 * 2. Top-level category (one segment, e.g. `/vintage/jacken`) — from the slug.
 * 3. Subpage without config (e.g. `/vintage/hosen/cord`) — nothing. The feed
 *    has no data for most subtypes, and falling back to the parent category
 *    made every subpage a duplicate of it. Zero hits then means noindex and
 *    no sitemap entry until someone configures the page in Directus.
 */
export function resolveListingFilter(slug: string[], brandHrefs: string[], config?: ListingFilterConfig | null): ListingFilter {
  const categories = (config?.categories ?? []).map((c) => c.trim()).filter(Boolean)
  const brands = (config?.brands ?? []).map((b) => b.trim()).filter(Boolean)
  const query = config?.query?.trim() || undefined

  if (categories.length || brands.length || query) {
    const categoryFilter = categories.length ? categories.map((c) => `category:${quote(c)}`).join(' OR ') : undefined
    return { filter: combineFilters(categoryFilter, brandFilterString(brands)), query }
  }

  const segments = categorySegmentsOf(slug, brandHrefs)
  if (segments.length > 1) {
    return { filter: `category:${quote(NO_MATCH_PREFIX + segments.join('/'))}` }
  }
  return { filter: buildCategoryFilter(slug, brandHrefs) }
}

export function buildCategoryFilter(slug: string[], brandHrefs: string[]): string | undefined {
  const categorySegments = categorySegmentsOf(slug, brandHrefs)
  if (categorySegments.length === 0) return undefined

  const lastSegment = categorySegments[categorySegments.length - 1]
  const allCategories = categorySegments.flatMap(
    (s) => SLUG_CATEGORY_MAP[s] ?? (s === lastSegment ? LEAF_CATEGORY_GROUPS[s] : undefined) ?? [s]
  )
  return allCategories.map((c) => `category:"${c}"`).join(' OR ')
}
