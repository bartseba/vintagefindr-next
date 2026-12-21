/**
 * Canonical links for the Ratgeber navigation.
 *
 * Almost every guide has a same-named leaf entry in `guide_categories`
 * (e.g. category "90er" under "dekaden" for the guide `90er`). The sidebar
 * and topic grid used to link those leaves by their category path
 * (`/ratgeber/dekaden/90er`), which only renders the guide because the
 * catch-all route falls back to the last URL segment — while the guide's
 * canonical URL is `/ratgeber/90er`. Google then crawled the variants and
 * rarely discovered the canonical URLs. These helpers resolve a category
 * path to the guide it actually shows, so links point at the canonical URL
 * and variants can be redirected to it.
 */

/**
 * Guides merged into another guide or renamed (old slug → current slug).
 * Merges are Phase 1.3 of docs/seo/ratgeber-seo-plan.md: several articles
 * competed for the same keyword. The old URLs permanently redirect to the
 * current guide and their category leaves are dropped from the navigation —
 * but only once the target guide is published, so the Directus side (archive
 * the old item, rename the slug) can follow the deploy without a gap.
 */
export const MERGED_GUIDES: Readonly<Record<string, string>> = {
  'authentizitaet-qualitaet': 'faelschungen-erkennen',
  'vintage-erkennen-guide': 'faelschungen-erkennen',
  'vintage-waschen-guide': 'pflege-reparieren',
  'pflege-reperieren': 'pflege-reparieren', // renamed: typo in the old slug
  'marken/vintage-sizing-guide': 'groessen-masse',
  '2000er': 'y2k',
  'ethische-aspekte': 'nachhaltigkeit-vintage',
  'nachhaltige-mode': 'nachhaltigkeit-vintage',
}

const lastSegment = (slug: string) => slug.slice(slug.lastIndexOf('/') + 1)

const MERGED_GUIDES_BY_LAST_SEGMENT = new Map(
  Object.entries(MERGED_GUIDES).map(([from, to]) => [lastSegment(from), to])
)

/** True for a URL path whose guide was merged into (or renamed to) a published guide. */
export function isMergedGuidePath(path: string, guideSlugs: ReadonlySet<string>): boolean {
  const mergedInto = MERGED_GUIDES_BY_LAST_SEGMENT.get(lastSegment(path))
  return mergedInto !== undefined && guideSlugs.has(mergedInto)
}

interface CategoryLike {
  slug: string
  href?: string
  children?: CategoryLike[]
}

/**
 * URL path of a guide category under `/ratgeber/`. Some CMS slugs already
 * embed their parent path ("marken/…"), only bare slugs get the ancestor
 * path prepended.
 */
export function guideCategoryPath(category: { slug: string }, ancestorPath = ''): string {
  if (category.slug.includes('/')) return category.slug
  return ancestorPath ? `${ancestorPath}/${category.slug}` : category.slug
}

/**
 * The guide slug a `/ratgeber/<path>` URL shows, or null for a category.
 * Same order as the catch-all route: full path, then the last segment, then
 * a unique guide whose slug ends in that segment (e.g. the category path
 * `grundlagen/vintage-sizing-guide` → guide `marken/vintage-sizing-guide`).
 * A merged guide (see `MERGED_GUIDES`) resolves to the guide it was merged
 * into, so all of its URL variants redirect there.
 */
export function resolveGuideSlug(path: string, guideSlugs: ReadonlySet<string>): string | null {
  const segments = path.split('/').filter(Boolean)
  if (segments.length === 0) return null
  const fullPath = segments.join('/')
  const last = segments[segments.length - 1]

  const mergedInto = MERGED_GUIDES_BY_LAST_SEGMENT.get(last)
  if (mergedInto && guideSlugs.has(mergedInto)) return mergedInto

  if (guideSlugs.has(fullPath)) return fullPath

  if (guideSlugs.has(last)) return last

  const suffixMatches = [...guideSlugs].filter((slug) => slug.endsWith(`/${last}`))
  return suffixMatches.length === 1 ? suffixMatches[0] : null
}

/** `/ratgeber/…` href for a category path: the guide's canonical URL if it resolves to one. */
export function ratgeberHref(path: string, guideSlugs: ReadonlySet<string>): string {
  return `/ratgeber/${resolveGuideSlug(path, guideSlugs) ?? path}`
}

/**
 * Copies the category tree with an `href` on every node. Children keep
 * resolving against the category path (not the guide slug), because that's
 * how category URLs are routed.
 */
export function withCategoryHrefs<T extends CategoryLike>(
  tree: T[],
  guideSlugs: ReadonlySet<string>,
  ancestorPath = ''
): Array<T & { href: string }> {
  return tree.flatMap((category) => {
    const path = guideCategoryPath(category, ancestorPath)
    // A leaf for a merged guide would only duplicate the surviving guide's entry.
    if (!category.children?.length && isMergedGuidePath(path, guideSlugs)) {
      return []
    }
    return {
      ...category,
      href: ratgeberHref(path, guideSlugs),
      children: category.children ? withCategoryHrefs(category.children as T[], guideSlugs, path) : category.children,
    }
  })
}

/** Breadcrumb chain (root → leaf) with an `href` on every entry. */
export function withChainHrefs<T extends { slug: string; href?: string }>(
  chain: T[],
  guideSlugs: ReadonlySet<string>
): Array<T & { href: string }> {
  let path = ''
  return chain.filter(Boolean).map((category) => {
    path = guideCategoryPath(category, path)
    return { ...category, href: ratgeberHref(path, guideSlugs) }
  })
}
