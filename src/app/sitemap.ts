import type { MetadataRoute } from 'next'
import { siteUrl, routes, infoRoutes } from '@/constant/routes'
import { getSitemapVintageUrls, getSitemapVintageEntries, getSitemapGuideUrls, getSitemapGuideCategoryUrls } from '@/lib/directus'
import { resolveListingFilter, categoryHrefOf } from '@/lib/algolia/filterConfig'
import { brandFacetValues, brandFilterString, combineFilters } from '@/lib/algolia/brandFacet'
import { searchProductCounts } from '@/lib/algolia/search'
import { isClickCreditsEnabled } from '@/lib/clickCredits'
import { isMergedGuidePath } from '@/lib/guideLinks'

/**
 * No `revalidate`/ISR here: the Directus client (`src/lib/directus.ts`)
 * deliberately sets `cache: 'no-store'` on every request (fixed a real
 * stale-data bug earlier — see that file's `buildClient()` comment), which
 * makes every fetch in this route "dynamic usage" and defeats static
 * generation/ISR outright — Next throws `Dynamic server usage` during the
 * build's prerender attempt if `revalidate` is set here (confirmed via a
 * real build). Matches `/vintage/[...slug]`'s own `force-dynamic` — this
 * route just re-fetches on every request, same as the rest of the CMS-
 * driven site; a sitemap isn't a hot path.
 */
export const dynamic = 'force-dynamic'

/**
 * Curated subset of `infoRoutes` — NOT `Object.values(infoRoutes)`.
 * `infoRoutes.support` ("/support") has no matching page under
 * `src/app/(info)` at all (dead constant, confirmed via `find`).
 * `favorites`/`following` are real routes but auth-gated personal pages
 * (redirect to `/?modal=login` when logged out) — not public content.
 */
const staticInfoPaths = [
  // Impressum, Datenschutz, AGB, Nutzungsbedingungen and /contact are
  // deliberately noindex (see their pages' metadata), so they stay out of
  // the sitemap — listing noindex URLs only produces "submitted but
  // excluded" warnings in Search Console.
  infoRoutes.kontakt,
  infoRoutes.hilfe,
  infoRoutes.partnerWerden,
  infoRoutes.uberUns,
  infoRoutes.unserePartner,
  infoRoutes.preise,
  infoRoutes.jobs,
  infoRoutes.dsaMeldung,
]

/**
 * Drops `/vintage/*` URLs whose listing is empty — the same check the page
 * itself uses for `noindex` (`/vintage/[...slug]/page.tsx`: category AND
 * brand filter, zero hits → noindex), so the sitemap never lists a URL the
 * page tells Google not to index. Content pages and URLs without a filter
 * are always kept. Fails open: if Directus or Algolia can't be reached, a
 * URL stays in rather than silently disappearing from the sitemap.
 */
async function withoutEmptyVintageListings(urls: string[]): Promise<string[]> {
  const entries = await getSitemapVintageEntries()
  if (!entries) return urls

  const contentPages = new Set(entries.navItems.filter((item) => item.isContentPage).map((item) => item.href))
  const brandBySlug = new Map(entries.brands.map((brand) => [brand.slug, brand]))
  const brandByHref = new Map(entries.brands.filter((brand) => brand.href).map((brand) => [brand.href as string, brand]))
  const brandSlugs = entries.brands.map((brand) => brand.slug)

  const checks: Array<{ url: string; filter: string; query?: string }> = []
  for (const url of urls) {
    const slug = url.replace(/^\/vintage\/?/, '').split('/').filter(Boolean)
    if (!url.startsWith('/vintage/') || slug.length === 0 || contentPages.has(url)) continue
    // Brand root page (`brands.href`) or brand × category (`/vintage/<brand>/…`).
    const brand = brandByHref.get(url) ?? (slug.length >= 2 ? brandBySlug.get(slug[0].toLowerCase()) : undefined)
    const brandFilter = brand ? brandFilterString(brandFacetValues(brand.slug, brand.name)) : undefined
    // Same Directus filter config the page itself uses (see `loadPageData`).
    const categoryHref = categoryHrefOf(slug, brandSlugs)
    const config = categoryHref ? entries.categoryFilters.get(categoryHref) ?? null : null
    const listing = resolveListingFilter(slug, brandSlugs, config)
    const filter = combineFilters(listing.filter, brandFilter)
    if (filter) checks.push({ url, filter, query: listing.query })
  }

  const counts = await searchProductCounts(checks.map(({ filter, query }) => ({ filter, query })))
  const empty = new Set(checks.filter((_, i) => counts[i] === 0).map((check) => check.url))
  return urls.filter((url) => !empty.has(url))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // /preise redirects away while click credits are switched off.
  const creditsEnabled = await isClickCreditsEnabled()
  const infoPaths = creditsEnabled ? staticInfoPaths : staticInfoPaths.filter((path) => path !== infoRoutes.preise)
  const staticPaths = [routes.home, routes.vintage, routes.ratgeber, ...infoPaths]

  const [vintageUrls, guideUrls, guideCategoryUrls] = await Promise.all([
    getSitemapVintageUrls(),
    getSitemapGuideUrls(),
    getSitemapGuideCategoryUrls(),
  ])

  /**
   * Some `guide_categories` are 1:1 leaf wrappers around a single guide,
   * slugged identically to that guide (e.g. category "pflege-reparieren"
   * under "grundlagen" vs. guide slug "pflege-reparieren"). Since
   * `getGuideBySlug`'s last-segment fallback (ratgeber/[...slug]/page.tsx)
   * resolves the nested category URL to the SAME guide anyway, keeping
   * both in the sitemap just duplicates content under two URLs — drop the
   * nested one whenever its last segment matches a real guide's slug.
   */
  const guideSlugLastSegments = new Set(guideUrls.map((url) => url.split('/').pop()))
  const dedupedGuideCategoryUrls = guideCategoryUrls.filter(
    (url) => !guideSlugLastSegments.has(url.split('/').pop())
  )

  // Merged guides only redirect now (MERGED_GUIDES in lib/guideLinks.ts).
  const guideSlugs = new Set(guideUrls.map((url) => url.replace(/^\/ratgeber\//, '')))
  const ratgeberUrls = [...guideUrls, ...dedupedGuideCategoryUrls].filter((url) => !isMergedGuidePath(url, guideSlugs))

  const indexableVintageUrls = await withoutEmptyVintageListings(vintageUrls)

  const allPaths = Array.from(new Set([...staticPaths, ...indexableVintageUrls, ...ratgeberUrls]))

  return allPaths.map((path) => ({ url: `${siteUrl}${path}` }))
}
