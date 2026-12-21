/**
 * Per-brand overrides for the templated `brand_pages` copy.
 *
 * `brand_pages` holds one template per category (e.g. `/vintage/hosen/shorts`)
 * with a `{brand}` placeholder, shared by every brand. An entry in the Directus
 * collection `brand_page_overrides` (brand slug + category href) replaces
 * individual fields for a single brand, e.g. Adidas shorts copy that talks
 * about track shorts instead of denim. Empty override fields fall back to the
 * template.
 */
export const BRAND_PAGE_OVERRIDE_FIELDS = ['h1', 'intro_html', 'seo_title', 'seo_description'] as const

export type BrandPageOverrideField = (typeof BRAND_PAGE_OVERRIDE_FIELDS)[number]

export type BrandPageOverride = Partial<Record<BrandPageOverrideField, string | null>>

export function applyBrandPageOverride<T extends BrandPageOverride>(
  template: T,
  override: BrandPageOverride | null | undefined
): T {
  if (!override) return template
  const merged = { ...template }
  for (const field of BRAND_PAGE_OVERRIDE_FIELDS) {
    const value = override[field]
    if (typeof value === 'string' && value.trim() !== '') {
      merged[field] = value as T[typeof field]
    }
  }
  return merged
}
