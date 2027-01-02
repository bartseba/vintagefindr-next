import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { cache } from 'react'

import {
  getAllBrandHrefs, getBrandCategoryPage, getGuidesBySlugs, getPublishedGuideSlugs, getBrands, getCategoryPage, getSidebarNavigationItems,
  getNavigationItemByHref, getHubContentPageById, getPopularBrands, getCategoryFilterConfig, type CategoryPage,
} from '@/lib/directus'
import { sanitizeHTML } from '@/lib/sanitize'
import { guidesForShopPage } from '@/lib/shopPageGuides'
import { ShopPageGuides } from '@/components/ratgeber/ShopPageGuides'
import { toAbsoluteCanonical } from '@/lib/brandPlaceholder'
import { siteUrl, companyName } from '@/constant/routes'
import { HubContentPageView } from '@/components/HubContentPageView'
import SeoFooter from '@/components/SeoFooter'
import { FaqBlockSection } from '@/components/FaqBlockSection'
import { CategorySearch } from '@/components/algolia/CategorySearch'
import { buildBreadcrumb, breadcrumbListJsonLd } from '@/lib/breadcrumb'
import { resolveListingFilter, categoryHrefOf } from '@/lib/algolia/filterConfig'
import { brandFilterString, combineFilters } from '@/lib/algolia/brandFacet'
import { trySearchProducts } from '@/lib/algolia/search'
import { legacyVintagePath } from '@/lib/legacyRedirects'

export const dynamic = 'force-dynamic'

/**
 * One Algolia call per request for both `generateMetadata` (noindex check)
 * and the page body (ItemList JSON-LD) — React `cache` dedupes it. `null`
 * means Algolia failed, not "no products".
 */
const getListedProducts = cache((productFilter: string, query?: string) => trySearchProducts(productFilter, 20, 'products', query))

interface PageProps {
  params: Promise<{ slug: string[] }>
}

/**
 * Ported from `vintage.$.tsx`'s loader. Also absorbs what `vintage.tsx` (the
 * parent layout) used to compute redundantly for the same URL — that split
 * was the Remix app's `useMatches()` parent-reads-child-loader-data
 * anti-pattern (migration plan problem #2). Next.js layouts and pages don't
 * share loader data that way, and there's no need to: this catch-all page
 * resolves the category/brand page exactly once and renders everything
 * itself, so `vintage/layout.tsx` can stay the dumb Header+children+Footer
 * wrapper it already is.
 */
async function resolveCategoryPage(fullPath: string): Promise<CategoryPage | null> {
  const brandHrefs = await getAllBrandHrefs()
  const pathSegments = fullPath.split('/')
  const containsBrandHref = brandHrefs.some((brandSlug) => pathSegments.includes(brandSlug))

  let categoryPage = await getBrands(fullPath)
  if (containsBrandHref && pathSegments.length > 2) {
    categoryPage = await getBrandCategoryPage(fullPath)
  }
  if (!categoryPage) {
    categoryPage = await getCategoryPage(fullPath)
  }
  return categoryPage
}

/**
 * Old pre-restructure path (e.g. `/vintage/nike/fleece/sweatshirt`) → 308 to
 * its current successor, but only if that successor actually renders, so a
 * redirect never lands on another 404. Called only once the path itself
 * resolved to nothing. Query params (`?modal=login`, `?page=1`) are dropped.
 */
async function redirectLegacyPath(slug: string[]): Promise<void> {
  const target = legacyVintagePath(slug)
  if (!target) return
  const targetSlug = target.replace(/^\/vintage\//, '').split('/')
  if (await loadPageData(targetSlug)) permanentRedirect(target)
}

async function loadPageData(slug: string[]) {
  const fullPath = `vintage/${slug.join('/')}`

  const navItem = await getNavigationItemByHref(`/${fullPath}`)
  if (navItem?.pageType === 'content_page' && navItem.ContentPage?.id) {
    const hubContentPage = await getHubContentPageById(navItem.ContentPage.id)
    if (hubContentPage) {
      return { type: 'content_page' as const, hubContentPage }
    }
  }

  const categoryPage = await resolveCategoryPage(fullPath)
  if (!categoryPage) return null

  const brandHrefs = await getAllBrandHrefs()
  /**
   * Filter config from Directus (`category_pages.filter_*`): the page's own
   * for category pages, the matching category page's for brand × category
   * pages (`/vintage/nike/hosen/jeans` uses `/vintage/hosen/jeans`).
   */
  const categoryHref = categoryHrefOf(slug, brandHrefs)
  const filterConfig = categoryPage.listingFilter !== undefined
    ? categoryPage.listingFilter
    : categoryHref && categoryHref !== `/${fullPath}` ? await getCategoryFilterConfig(categoryHref) : null
  const { filter: categoryFilter, query: fixedQuery } = resolveListingFilter(slug, brandHrefs, filterConfig)
  /**
   * What the page actually lists: category AND brand. Server-side checks
   * (noindex for empty pages, JSON-LD ItemList) must use this, not the bare
   * category filter, or an empty brand page counts the category's products
   * from every other brand.
   */
  const productFilter = combineFilters(categoryFilter, brandFilterString(categoryPage.brandFacetValues ?? []))

  return { type: 'category_page' as const, categoryPage, fullPath, categoryFilter, productFilter, fixedQuery }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const data = await loadPageData(slug)
  const pathname = `/vintage/${slug.join('/')}`

  if (!data) {
    await redirectLegacyPath(slug)
    return {
      title: `Kategorie nicht gefunden | ${companyName}`,
      description: 'Die angeforderte Kategorie wurde nicht gefunden.',
      alternates: { canonical: `${siteUrl}${pathname}` },
    }
  }

  if (data.type === 'content_page') {
    const { hubContentPage } = data
    const title = hubContentPage.seoTitle ?? hubContentPage.introHeadline ?? companyName
    const description = hubContentPage.seoDescription ?? ''
    return {
      title,
      description,
      alternates: { canonical: `${siteUrl}${pathname}` },
      robots: 'index, follow',
      openGraph: { title, description, type: 'website' },
    }
  }

  const { categoryPage, productFilter, fixedQuery } = data
  const canonical = toAbsoluteCanonical(siteUrl, categoryPage.canonical_url, pathname)

  /**
   * Interim mitigation for pages indexed with zero products (root cause is
   * a Shopify-sync reconciliation gap outside this repo, see Nov 2026 SEO
   * audit) — `follow` stays on so internal links/breadcrumbs still get
   * crawled, only the empty listing itself is kept out of the index. Uses
   * the category AND brand filter, so an empty brand page doesn't count other
   * brands' products. Skips the check when there's neither (no way to tell
   * emptiness then). An Algolia error (`null`) keeps the page indexable:
   * only a successful search with zero hits counts as empty, otherwise a
   * rate limit or outage would flip full listings to noindex.
   */
  const listed = productFilter ? await getListedProducts(productFilter, fixedQuery) : null
  const hasProducts = listed === null || listed.length > 0

  return {
    title: categoryPage.seo_title,
    description: categoryPage.seo_description,
    alternates: { canonical },
    robots: hasProducts ? 'index, follow' : 'noindex, follow',
    openGraph: { title: categoryPage.seo_title, description: categoryPage.seo_description, type: 'website' },
  }
}

/** Brand/category/decade guides that fit this shop page, for internal links into the Ratgeber. */
async function loadShopPageGuides(slug: string[]) {
  const guideSlugs = await getPublishedGuideSlugs()
  return getGuidesBySlugs(guidesForShopPage(slug, guideSlugs))
}

export default async function VintageCategoryPage({ params }: PageProps) {
  const { slug } = await params
  const [data, shopPageGuides] = await Promise.all([loadPageData(slug), loadShopPageGuides(slug)])
  if (!data) {
    await redirectLegacyPath(slug)
    notFound()
  }

  if (data.type === 'content_page') {
    const fullPath = `vintage/${slug.join('/')}`
    return (
      <>
        <HubContentPageView
          hubContentPage={data.hubContentPage}
          breadcrumb={buildBreadcrumb(fullPath)}
        />
        <ShopPageGuides guides={shopPageGuides} />
      </>
    )
  }

  const { categoryPage, fullPath, categoryFilter, productFilter, fixedQuery } = data
  const sidebarItems = await getSidebarNavigationItems()
  const popularBrands = await getPopularBrands()
  const defaultSortIndex = fullPath.includes('neuester-drop') ? 'products_new' : undefined
  const showCategoryFilter = fullPath.includes('neuester-drop')
  const seoFooterData = categoryPage.seo_footer ?? categoryPage.seo_brand_footer
  const breadcrumb = buildBreadcrumb(fullPath)

  /**
   * ItemList, not Product/Offer — VintageFindr is an aggregator, not the
   * merchant of record, so we describe the listing, not sell the items
   * ourselves. `url` points at the vendor's own product_url (comparison-
   * shopping-engine pattern), not `/go/[productId]` — that's our own
   * tracking interstitial, noindex'd, and not a stable per-product target.
   */
  const listedProducts = (productFilter ? await getListedProducts(productFilter, fixedQuery) : null) ?? []
  const itemListJsonLd = listedProducts.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: listedProducts
      .filter((p) => p.product_url)
      .map((p, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: p.product_url,
        name: p.title,
        image: p.image_url_1,
      })),
  } : null

  const nonce = (await headers()).get('x-nonce') ?? undefined

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbListJsonLd(breadcrumb)) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="lg:flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <CategorySearch
              keyword={categoryPage.keyword?.[0]}
              sidebarItems={sidebarItems}
              user={null}
              userFavorites={[]}
              defaultSortIndex={defaultSortIndex}
              brand={categoryPage.brand}
              altText={categoryPage.altText}
              h1={categoryPage.h1}
              introSafeHtml={categoryPage.intro_html ? sanitizeHTML(categoryPage.intro_html) : undefined}
              breadcrumb={breadcrumb}
              popularBrands={popularBrands}
              categoryFilter={categoryFilter}
              fixedQuery={fixedQuery}
              brandFacetValues={categoryPage.brandFacetValues}
              showCategoryFilter={showCategoryFilter}
            />
          </div>
        </div>
      </div>
      <ShopPageGuides guides={shopPageGuides} />
      {categoryPage.faqBlock && (
        <div className="xl:container xl:m-auto xl:px-4 lg:px-0">
          <FaqBlockSection block={categoryPage.faqBlock} />
        </div>
      )}
      {seoFooterData && <SeoFooter {...seoFooterData} />}
    </>
  )
}
