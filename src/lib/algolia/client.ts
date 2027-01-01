'use client'

import { liteClient as algoliasearch } from 'algoliasearch/lite'

/**
 * The Remix app instantiated two separate `liteClient`s (SearchClient.tsx +
 * SearchClientSSR.tsx) with hardcoded App ID / Search API key literals
 * instead of reading them from env vars. This consolidates to one shared
 * client reading the public env vars — a straight duplication/hardcoding
 * cleanup, not a behavior change.
 *
 * `NEXT_PUBLIC_*` values are inlined into the browser bundle at build
 * time. On platforms (e.g. Railway) where env vars are only injected at
 * container runtime, not during `next build`, these come back `undefined`
 * — passing that straight into `algoliasearch()` throws synchronously
 * ("`appId` is missing.") and crashes the whole page on load. Falling
 * back to a non-empty placeholder keeps client construction safe; actual
 * search calls then just fail at the network level (already handled by
 * the try/catch in every caller / InstantSearch's own error state)
 * instead of crashing module evaluation.
 */
const appId = process.env.NEXT_PUBLIC_ALGOLIA_APP_ID || 'missing-app-id'
const publicKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY || 'missing-api-key'

const isServer = typeof window === 'undefined'

/**
 * During SSR every Algolia request comes from the same host IP, so the
 * public key's per-IP rate limit (meant for browsers) is used up by regular
 * traffic within the hour. The server render therefore uses the server-only
 * `ALGOLIA_SEARCH_SERVER_API_KEY` (no per-IP limit). It is not `NEXT_PUBLIC_`,
 * so it is read at runtime on the server and never inlined into the browser
 * bundle; in the browser this branch falls back to the public key.
 */
const serverKey = isServer ? process.env.ALGOLIA_SEARCH_SERVER_API_KEY : undefined

const baseClient = algoliasearch(appId, serverKey || publicKey)

type SearchArgs = Parameters<typeof baseClient.search>
type SearchResult = Awaited<ReturnType<typeof baseClient.search>>

function emptyResults(requests: SearchArgs[0]): SearchResult {
  const list = Array.isArray(requests) ? requests : (requests as { requests?: unknown[] })?.requests ?? []
  return {
    results: list.map((request) => {
      const r = (request ?? {}) as { indexName?: string; query?: string; params?: { query?: string; hitsPerPage?: number }; hitsPerPage?: number }
      return {
        index: r.indexName ?? 'products',
        hits: [],
        nbHits: 0,
        page: 0,
        nbPages: 0,
        hitsPerPage: r.params?.hitsPerPage ?? r.hitsPerPage ?? 20,
        processingTimeMS: 0,
        exhaustiveNbHits: true,
        query: r.params?.query ?? r.query ?? '',
        params: '',
      }
    }),
  } as unknown as SearchResult
}

/**
 * `InstantSearchNext` never finishes the server render when the SSR search
 * request fails (rate limit, outage, bad key) — the page hangs until the
 * proxy times out. On the server, a failed search therefore resolves to
 * empty results: the page renders without products and the browser then
 * retries the search itself. Browser behavior is unchanged.
 */
export const searchClient: typeof baseClient = isServer
  ? {
      ...baseClient,
      search: (async (...args: SearchArgs) => {
        try {
          return await baseClient.search(...args)
        } catch (error) {
          console.error('Algolia SSR search failed, rendering empty results:', error)
          return emptyResults(args[0])
        }
      }) as typeof baseClient.search,
    }
  : baseClient

/**
 * A client that puts `fixedQuery` in front of every search's own query —
 * for category pages narrowed by a product-type term maintained in Directus
 * (`category_pages.filter_query`, e.g. "Langarmshirt"). The visitor's search
 * box and URL keep only their own input; facet and hit requests both get the
 * combined query, so counts match the listing. Returns `client` unchanged
 * when there's no fixed query.
 */
export function withFixedQuery(client: typeof searchClient, fixedQuery?: string): typeof searchClient {
  const prefix = fixedQuery?.trim()
  if (!prefix) return client
  return {
    ...client,
    search: ((requests: SearchArgs[0], ...rest: unknown[]) => {
      const list = Array.isArray(requests) ? requests : (requests as { requests?: unknown[] })?.requests
      const mapped = (list ?? []).map((request) => {
        const r = request as { query?: string; params?: { query?: string } }
        if (r.params) {
          return { ...r, params: { ...r.params, query: [prefix, r.params.query].filter(Boolean).join(' ') } }
        }
        return { ...r, query: [prefix, r.query].filter(Boolean).join(' ') }
      })
      const next = Array.isArray(requests) ? mapped : { ...(requests as object), requests: mapped }
      return (client.search as (...args: unknown[]) => ReturnType<typeof client.search>)(next, ...rest)
    }) as typeof client.search,
  }
}
