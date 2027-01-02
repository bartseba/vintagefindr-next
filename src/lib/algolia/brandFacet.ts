/**
 * Maps a brand page to the values the Algolia `brand` attribute actually
 * holds. URL slugs (`ralphlauren`, `thenorthface`) and Directus display names
 * (`Levi's`) don't always match the indexed value (`Polo Ralph Lauren`,
 * `The North Face`, `Levis`), so a page filters on every candidate, OR-ed —
 * an extra candidate that matches nothing is harmless. Algolia facet matching
 * is case-insensitive, so `nike` matches `Nike`.
 */

/** Indexed brand values that can't be derived from the slug or the Directus name. */
const EXTRA_BRAND_VALUES: Readonly<Record<string, readonly string[]>> = {
  ralphlauren: ['Polo Ralph Lauren'],
}

export function brandFacetValues(slug: string | undefined, displayName?: string | null): string[] {
  const normalizedSlug = slug?.trim().toLowerCase() ?? ''
  const candidates = [normalizedSlug, displayName?.trim() ?? '', ...(EXTRA_BRAND_VALUES[normalizedSlug] ?? [])]
  const seen = new Set<string>()
  return candidates.filter((value) => {
    const key = value.toLowerCase()
    if (!value || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** `facetFilters` form: one inner array = OR. */
export function brandFacetFilter(values: readonly string[]): string[][] {
  return values.length ? [values.map((value) => `brand:${value}`)] : []
}

/** `filters` string form, e.g. `(brand:"Polo Ralph Lauren" OR brand:"ralphlauren")`. */
export function brandFilterString(values: readonly string[]): string | undefined {
  if (!values.length) return undefined
  const quote = (value: string) => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
  return `(${values.map((value) => `brand:${quote(value)}`).join(' OR ')})`
}

/** True when `filter` has an `AND` outside any parentheses or quotes. */
function hasTopLevelAnd(filter: string): boolean {
  let depth = 0
  let inQuotes = false
  for (let i = 0; i < filter.length; i++) {
    const char = filter[i]
    if (char === '\\') { i++; continue }
    if (char === '"') inQuotes = !inQuotes
    else if (!inQuotes && char === '(') depth++
    else if (!inQuotes && char === ')') depth--
    else if (!inQuotes && depth === 0 && filter.startsWith(' AND ', i)) return true
  }
  return false
}

/**
 * AND-combines optional `filters` strings, wrapping each in parentheses.
 * A part that is itself already AND-combined stays unwrapped: Algolia only
 * accepts `(X OR Y) AND Z`, so `((X) AND (Y)) AND (Z)` is rejected ("filter
 * (X AND Y) OR Z is not allowed") — that broke brand × workwear pages, whose
 * Directus config already combines categories AND workwear brands.
 */
export function combineFilters(...parts: Array<string | undefined>): string | undefined {
  const present = parts.filter((part): part is string => !!part?.trim())
  if (present.length <= 1) return present[0]
  return present.map((part) => (hasTopLevelAnd(part) ? part : `(${part})`)).join(' AND ')
}
