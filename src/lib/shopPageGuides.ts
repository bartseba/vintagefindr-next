/**
 * Which Ratgeber guides fit a `/vintage/…` shop page.
 *
 * Shop pages carry the search demand and get crawled, but used to link the
 * Ratgeber only via the main navigation — so most guides had no internal
 * links from indexed pages. This maps URL segments (brand, category,
 * decade) to guide slugs so every matching shop page links its guides.
 */

/** Brand slugs whose guide doesn't follow `marken/<brand>-vintage-guide`. */
const BRAND_GUIDE_ALIASES: Record<string, string> = {
  carhartt: 'carhartt-vintage-guide',
  levis: 'levis-501-505-guide',
  polosport: 'marken/polo-sport-vintage-guide',
  ralphlauren: 'klassiker/vintage-polos-guide',
  stoneisland: 'marken/stone-island-vintage-guide',
  thenorthface: 'marken/the-north-face-vintage-guide',
  'tommy-hilfiger': 'tommy-hilfiger-vintage-guide',
}

/** Category URL segments → guide slug. */
const CATEGORY_GUIDES: Record<string, string> = {
  bomber: 'vintage-bomber-jacken-guide',
  cargo: 'cargo-pants-guide',
  hoodie: 'vintage-hoodies-guide',
  hoodies: 'vintage-hoodies-guide',
  jeans: 'levis-501-505-guide',
  jeansjacken: 'klassiker/jeansjacke',
  jogginghosen: 'vintage-trackpants-guide',
  polos: 'klassiker/vintage-polos-guide',
  skate: 'skate-vintage-guide',
  trackpants: 'vintage-trackpants-guide',
  trainingsjacken: 'trainings-jacken',
  trikots: 'trikots',
  windbreaker: 'vintage-windbreaker-guide',
}

/** Decade URL segments → guide slug. */
const DECADE_GUIDES: Record<string, string> = {
  '80s': '80er',
  '90s': '90er',
  y2k: 'y2k',
  '2000s': 'y2k',
}

function brandGuide(segment: string): string {
  return BRAND_GUIDE_ALIASES[segment] ?? `marken/${segment}-vintage-guide`
}

/**
 * Up to `limit` guide slugs for a shop page, most relevant first: the
 * brand guide, then the most specific category guide, then the decade
 * guide. Only slugs of published guides are returned.
 */
export function guidesForShopPage(slug: string[], guideSlugs: ReadonlySet<string>, limit = 2): string[] {
  const segments = slug.map((s) => s.toLowerCase()).filter((s) => s && s !== 'vintage')
  const candidates: string[] = []

  for (const segment of segments) {
    const guide = brandGuide(segment)
    if (guideSlugs.has(guide)) {
      candidates.push(guide)
      break
    }
  }

  const category = [...segments].reverse().find((segment) => CATEGORY_GUIDES[segment])
  if (category) candidates.push(CATEGORY_GUIDES[category])

  const decade = segments.find((segment) => DECADE_GUIDES[segment])
  if (decade) candidates.push(DECADE_GUIDES[decade])

  return [...new Set(candidates)].filter((guide) => guideSlugs.has(guide)).slice(0, limit)
}
