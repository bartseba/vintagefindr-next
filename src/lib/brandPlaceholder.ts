/**
 * Resolves the `{brand}` placeholder used in `brand_pages` templates.
 *
 * Visible copy gets the brand's display name from the `brands` collection
 * (e.g. `Levi's`), while URLs — `href` attributes inside HTML, canonical
 * URLs and footer link hrefs — get the lowercase slug (e.g. `levis`).
 * Previously both used the capitalized slug, which produced copy like
 * "Levis" and links like `/vintage/Levis/...` that only worked via the
 * lowercase redirect in `src/proxy.ts`.
 */
export interface BrandPlaceholder {
  /** Lowercase URL slug, e.g. `levis`. */
  slug: string
  /** Display name for copy, e.g. `Levi's`. */
  name: string
}

const HREF_ATTRIBUTE = /href=(["'])(.*?)\1/g

/** Replaces `{brand}` in a URL with the slug. */
export function replaceBrandInUrl<T>(value: T, brand: BrandPlaceholder): T {
  if (typeof value !== 'string') return value
  return value.replaceAll('{brand}', brand.slug) as unknown as T
}

/** Replaces `{brand}` in copy/HTML: slug inside href attributes, display name elsewhere. */
export function replaceBrandInText<T>(value: T, brand: BrandPlaceholder): T {
  if (typeof value !== 'string') return value
  return value
    .replace(HREF_ATTRIBUTE, (_match, quote: string, url: string) => `href=${quote}${url.replaceAll('{brand}', brand.slug)}${quote}`)
    .replaceAll('{brand}', brand.name) as unknown as T
}

/**
 * Turns a stored canonical URL into an absolute one. Accepts both paths
 * (`/vintage/adidas`) and full URLs (`https://vintagefindr.de/vintage/adidas`)
 * — `brand_pages` #53 stored a full URL, which used to be prefixed with the
 * site URL a second time.
 */
export function toAbsoluteCanonical(siteUrl: string, canonical: string | null | undefined, fallbackPath: string): string {
  const value = canonical?.trim()
  if (!value) return `${siteUrl}${fallbackPath}`
  if (/^https?:\/\//i.test(value)) return value
  return `${siteUrl}${value.startsWith('/') ? value : `/${value}`}`
}
