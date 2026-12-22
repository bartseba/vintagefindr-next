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

/** AND-combines optional `filters` strings, wrapping each in parentheses. */
export function combineFilters(...parts: Array<string | undefined>): string | undefined {
  const present = parts.filter((part): part is string => !!part?.trim())
  if (present.length <= 1) return present[0]
  return present.map((part) => `(${part})`).join(' AND ')
}
