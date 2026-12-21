import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'

import {
  getGuideCategories, buildCategoryTree, getGuideCategoryBySlugPath,
  getGuidesByCategory, getGuideBySlug, getRelatedGuides, getCategoryPath,
  estimateReadingMinutes, getPublishedGuideSlugs,
  type Guide, type GuideCategory,
} from '@/lib/directus'
import { resolveGuideSlug, withCategoryHrefs, withChainHrefs } from '@/lib/guideLinks'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbListJsonLd, type BreadcrumbSegment } from '@/lib/breadcrumb'
import { RatgeberShell } from '@/components/ratgeber/RatgeberShell'
import { CategoryView } from '@/components/ratgeber/CategoryView'
import { GuideView } from '@/components/ratgeber/GuideView'
import { companyName, siteUrl } from '@/constant/routes'

interface PageProps {
  params: Promise<{ slug: string[] }>
}

/**
 * Ported from `ratgeber.$.tsx`'s loader. A path that shows a guide (full
 * path, last segment, or a unique slug suffix — see `resolveGuideSlug`) is
 * served only at the guide's own slug: every other variant (e.g.
 * `/ratgeber/dekaden/90er` for the guide `90er`) gets a permanent redirect
 * to the canonical URL. Otherwise the path is a category.
 */
async function resolvePage(slug: string[]) {
  const segments = slug.filter(Boolean)
  const fullPath = segments.join('/')
  const guideSlugs = await getPublishedGuideSlugs()

  const guideSlug = resolveGuideSlug(fullPath, guideSlugs)
  if (guideSlug && guideSlug !== fullPath) {
    permanentRedirect(`/ratgeber/${guideSlug}`)
  }

  const guide = guideSlug ? await getGuideBySlug(guideSlug) : null
  if (guide) {
    const [breadcrumbs, relatedGuides] = await Promise.all([
      getCategoryPath(guide.category),
      getRelatedGuides(guide.category, guide.id, 5),
    ])
    return { type: 'guide' as const, guide, breadcrumbs: withChainHrefs(breadcrumbs, guideSlugs), relatedGuides }
  }

  const category = await getGuideCategoryBySlugPath(segments)
  if (category) {
    const [guides, breadcrumbs] = await Promise.all([
      getGuidesByCategory(category.id),
      getCategoryPath(category.id),
    ])
    return { type: 'category' as const, category, guides, breadcrumbs: withChainHrefs(breadcrumbs, guideSlugs) }
  }

  return null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const data = await resolvePage(slug)
  const pathname = `/ratgeber/${slug.join('/')}`

  if (!data) {
    return {
      title: 'Seite nicht gefunden | Vintage Ratgeber',
      description: 'Die gesuchte Seite wurde nicht gefunden.',
    }
  }

  if (data.type === 'guide') {
    const { guide } = data
    const title = guide.seo_title || `${guide.title} – Vintage Ratgeber`
    const description = guide.seo_description || `Guide zu ${guide.title}: Hintergründe, Tipps und Beispiele rund um Vintage Mode, Second Hand und nachhaltige, langlebige Kleidung.`
    const keywords = guide.seo_keywords || `Vintage, Second Hand, nachhaltige Mode, ${guide.title}, Vintage Ratgeber, Guide, Pflege, Größen, Marken, 80er, 90er, 2000er`
    const canonicalUrl = `${siteUrl}/ratgeber/${guide.slug}`
    const ogImage = guide.hero_image || 'https://vintagefinder.b-cdn.net/og/vintage-ratgeber-guide.jpg'

    return {
      title,
      description,
      keywords,
      robots: 'index, follow',
      alternates: { canonical: canonicalUrl },
      openGraph: { title, description, type: 'article', url: canonicalUrl, images: [ogImage] },
      twitter: { card: 'summary_large_image', title, description },
    }
  }

  const { category, breadcrumbs } = data
  const parentCategory = breadcrumbs[breadcrumbs.length - 1]
  const title = category.seo_title || parentCategory?.seo_title || `${category.name} | Vintage Ratgeber`
  const description = `Alle Artikel zum Thema ${category.name} im Vintage Ratgeber`

  return {
    title,
    description,
    alternates: { canonical: `${siteUrl}${pathname}` },
    openGraph: { title, description },
  }
}

const FALLBACK_IMAGE = 'https://vintagefinder.b-cdn.net/og/vintage-ratgeber-guide.jpg'

/** Start → Ratgeber → category chain (same URL rule as the sidebar). */
function breadcrumbSegments(categories: GuideCategory[]): BreadcrumbSegment[] {
  const segments: BreadcrumbSegment[] = [
    { label: 'Start', href: '/' },
    { label: 'Ratgeber', href: '/ratgeber' },
  ]
  for (const category of categories.filter(Boolean)) {
    if (category.href) segments.push({ label: category.name, href: category.href })
  }
  return segments
}

function plainText(html: string | null | undefined): string {
  return (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function guideJsonLd(guide: Guide, categories: GuideCategory[]) {
  const url = `${siteUrl}/ratgeber/${guide.slug}`
  const crumbs = [...breadcrumbSegments(categories), { label: guide.title, href: `/ratgeber/${guide.slug}` }]
  const wordCount = plainText(guide.body).split(/\s+/).filter(Boolean).length
  const organization = { '@type': 'Organization', name: companyName, url: siteUrl }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: guide.title,
        description: plainText(guide.seo_description || guide.excerpt) || undefined,
        image: guide.hero_image || FALLBACK_IMAGE,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        inLanguage: 'de-DE',
        // Only emit dates that are actually maintained in the CMS
        // Directus returns zone-less datetimes; a plain ISO date is unambiguous
        datePublished: guide.published_at?.slice(0, 10) || undefined,
        dateModified: guide.published_at?.slice(0, 10) || undefined,
        articleSection: categories[categories.length - 1]?.name,
        keywords: guide.tag_slugs?.length ? guide.tag_slugs.join(', ') : undefined,
        wordCount: wordCount || undefined,
        timeRequired: `PT${estimateReadingMinutes(guide.body || guide.excerpt)}M`,
        author: organization,
        publisher: {
          ...organization,
          logo: { '@type': 'ImageObject', url: `${siteUrl}/latest-02.png` },
        },
        isPartOf: { '@type': 'CollectionPage', '@id': `${siteUrl}/ratgeber#webpage` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      { ...breadcrumbListJsonLd(crumbs), '@context': undefined, '@id': `${url}#breadcrumb` },
    ],
  }
}

function categoryJsonLd(category: GuideCategory, categories: GuideCategory[], guides: Guide[], pathname: string) {
  const url = `${siteUrl}${pathname}`
  const crumbs = breadcrumbSegments(categories.some((c) => c?.id === category.id) ? categories : [...categories, { ...category, href: pathname }])

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: `${category.name} – Vintage Ratgeber`,
        description: plainText(category.intro_html) || `Alle Artikel zum Thema ${category.name} im Vintage Ratgeber`,
        inLanguage: 'de-DE',
        isPartOf: { '@type': 'CollectionPage', '@id': `${siteUrl}/ratgeber#webpage` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: guides.length,
          itemListElement: guides.map((guide, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: guide.title,
            url: `${siteUrl}/ratgeber/${guide.slug}`,
          })),
        },
      },
      { ...breadcrumbListJsonLd(crumbs), '@context': undefined, '@id': `${url}#breadcrumb` },
    ],
  }
}

export default async function RatgeberCatchAllPage({ params }: PageProps) {
  const { slug } = await params
  const [data, allCategories, guideSlugs] = await Promise.all([
    resolvePage(slug),
    getGuideCategories(),
    getPublishedGuideSlugs(),
  ])
  if (!data) notFound()

  const categoryTree = withCategoryHrefs(buildCategoryTree(allCategories), guideSlugs)

  const jsonLd =
    data.type === 'guide'
      ? guideJsonLd(data.guide, data.breadcrumbs)
      : categoryJsonLd(data.category, data.breadcrumbs, data.guides, `/ratgeber/${slug.join('/')}`)

  return (
    <RatgeberShell categoryTree={categoryTree} breadcrumbs={data.breadcrumbs}>
      <JsonLd data={jsonLd} />
      {data.type === 'category' && <CategoryView category={data.category} guides={data.guides} />}
      {data.type === 'guide' && <GuideView guide={data.guide} relatedGuides={data.relatedGuides} />}
    </RatgeberShell>
  )
}
