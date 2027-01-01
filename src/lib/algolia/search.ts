import 'server-only'
import { liteClient as algoliasearch } from 'algoliasearch/lite'

/**
 * Lazily constructed — must not run at module scope. `/` has no dynamic
 * segments, so Next.js executes this module during `next build`'s static
 * prerender attempt, where platform env vars (e.g. Railway) aren't
 * injected yet; an eager `algoliasearch(...)` call there throws
 * "`appId` is missing" and fails the whole build.
 */
let searchClient: ReturnType<typeof algoliasearch> | null = null

function getSearchClient() {
  const appId = process.env.ALGOLIA_APP_ID || process.env.NEXT_PUBLIC_ALGOLIA_APP_ID
  // Server-only key without a per-IP rate limit: every server-side call
  // comes from the same host IP, so the public browser key (limited per IP)
  // would be exhausted by regular traffic within the hour.
  const apiKey = process.env.ALGOLIA_SEARCH_SERVER_API_KEY || process.env.ALGOLIA_SEARCH_API_KEY || process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY
  if (!appId || !apiKey) return null
  if (!searchClient) searchClient = algoliasearch(appId, apiKey)
  return searchClient
}

export interface ProductHit {
  objectID: string
  id: string
  title: string
  brand?: string
  category?: string
  price: number
  currency: string
  condition?: string
  vintage_styles?: string
  image_url_1?: string
  vendor_name?: string
  gender?: string
  vendor_id?: string
  product_url?: string
  checkout_url?: string
  tags?: string[]
  shipping_cost?: number
  free_shipping_threshold?: number
  delivery_time_min_days?: number
  delivery_time_max_days?: number
  tax_included?: boolean
  tax_rate?: number
}

/**
 * Direct server-side product search, used for the non-interactive hub-page
 * teaser sections (`HubSection`) instead of the full InstantSearch client
 * widget tree. Next.js 16 hard-blocks importing `react-dom/server` anywhere
 * in the Server Component module graph, which is what the Remix app's
 * `getServerState` + `renderToString` SSR pattern relies on — a real
 * InstantSearch-based port needs a different design (deferred to sub-phase
 * 2.2, where actual user-driven refinement/sort/pagination is needed). These
 * teaser sections only ever render a fixed `filterQuery` with no user
 * interaction, so a plain server-side search call is both simpler and a
 * better fit for the App Router than mounting the InstantSearch machinery
 * just to render a static list.
 */
export async function searchProducts(filters: string, hitsPerPage = 12, indexName = 'products'): Promise<ProductHit[]> {
  return (await trySearchProducts(filters, hitsPerPage, indexName)) ?? []
}

/**
 * Like `searchProducts`, but returns `null` when Algolia fails (outage,
 * rate limit, bad key) instead of `[]`, so callers can tell "no products"
 * apart from "couldn't check" — e.g. the category page's noindex decision,
 * which must not flip a full listing to noindex because of an API error.
 */
export async function trySearchProducts(filters: string, hitsPerPage = 12, indexName = 'products', query?: string): Promise<ProductHit[] | null> {
  const client = getSearchClient()
  if (!client) return null
  try {
    const { results } = await client.searchForHits<ProductHit>({
      requests: [
        {
          indexName,
          query: query || undefined,
          filters: filters || undefined,
          hitsPerPage,
        },
      ],
    })
    return results[0]?.hits ?? []
  } catch (error) {
    console.error('Algolia search failed:', error)
    return null
  }
}

/**
 * Newest-first search for saved-search alerts (`products_new` replica).
 * Unlike `searchProducts` this throws on failure, so the alert cron can
 * skip a search instead of treating an outage as "no new items".
 */
export async function searchNewestForAlert(
  params: { query: string; facetFilters?: string[][]; numericFilters?: string[]; filters?: string },
  hitsPerPage = 30
): Promise<ProductHit[]> {
  const client = getSearchClient()
  if (!client) throw new Error('Algolia is not configured')
  const { results } = await client.searchForHits<ProductHit>({
    requests: [
      {
        indexName: 'products_new',
        query: params.query,
        facetFilters: params.facetFilters,
        numericFilters: params.numericFilters,
        filters: params.filters,
        hitsPerPage,
      },
    ],
  })
  return results[0]?.hits ?? []
}

/**
 * Total hit count for a filter expression, without fetching hit payloads
 * (`hitsPerPage: 0`) — used for "X+ Produkte" style counts (e.g. `BrandCard`)
 * where only the number matters.
 */
export async function searchProductCount(filters: string): Promise<number> {
  if (!filters) return 0
  const client = getSearchClient()
  if (!client) return 0
  try {
    const { results } = await client.searchForHits<ProductHit>({
      requests: [
        {
          indexName: 'products',
          filters,
          hitsPerPage: 0,
        },
      ],
    })
    return results[0]?.nbHits ?? 0
  } catch (error) {
    console.error('Algolia count failed:', error)
    return 0
  }
}

/**
 * Hit counts for many filter/query pairs in as few requests as possible
 * (multi-query, `hitsPerPage: 0`). Same order as `searches`; `null` for every
 * entry of a chunk whose request failed, so callers can fail open.
 */
export async function searchProductCounts(
  searches: Array<{ filter?: string; query?: string }>,
  chunkSize = 50
): Promise<Array<number | null>> {
  const client = getSearchClient()
  if (!client) return searches.map(() => null)
  const counts: Array<number | null> = []
  for (let start = 0; start < searches.length; start += chunkSize) {
    const chunk = searches.slice(start, start + chunkSize)
    try {
      const { results } = await client.searchForHits<ProductHit>({
        requests: chunk.map(({ filter, query }) => ({
          indexName: 'products',
          query: query || undefined,
          filters: filter || undefined,
          hitsPerPage: 0,
        })),
      })
      counts.push(...chunk.map((_, i) => results[i]?.nbHits ?? null))
    } catch (error) {
      console.error('Algolia batch count failed:', error)
      counts.push(...chunk.map(() => null))
    }
  }
  return counts
}
