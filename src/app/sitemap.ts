import type { MetadataRoute } from 'next'
import { siteUrl, routes, infoRoutes } from '@/constant/routes'
import { getSitemapVintageUrls, getSitemapGuideUrls, getSitemapGuideCategoryUrls } from '@/lib/directus'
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
  infoRoutes.impressum,
  infoRoutes.datenschutz,
  infoRoutes.agb,
  infoRoutes.nutzungsbedingungen,
  infoRoutes.kontakt,
  infoRoutes.contact,
  infoRoutes.hilfe,
  infoRoutes.partnerWerden,
  infoRoutes.uberUns,
  infoRoutes.unserePartner,
  infoRoutes.preise,
  infoRoutes.jobs,
  infoRoutes.dsaMeldung,
]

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

  const allPaths = Array.from(new Set([...staticPaths, ...vintageUrls, ...ratgeberUrls]))

  return allPaths.map((path) => ({ url: `${siteUrl}${path}` }))
}
