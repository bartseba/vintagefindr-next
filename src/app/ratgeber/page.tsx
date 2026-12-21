import type { Metadata } from 'next'
import Link from 'next/link'
import {
  getGuideCategories,
  buildCategoryTree,
  getHighlightSectionByPlacement,
  searchGuides,
  getGuideCountsByCategory,
  countWithChildren,
  guideCategoryPath,
  getLatestHighlightGuides,
  getPublishedGuideSlugs,
} from '@/lib/directus'
import { withCategoryHrefs } from '@/lib/guideLinks'
import RatgeberHeroSection, { MagazinSectionHead } from '@/components/RatgeberHeroSection'
import { RatgeberTopicGrid } from '@/components/ratgeber/RatgeberTopicGrid'
import { RatgeberSearchHero } from '@/components/ratgeber/RatgeberSearchHero'
import { GuideCard } from '@/components/ratgeber/GuideCard'
import { RatgeberFaq } from '@/components/ratgeber/RatgeberFaq'
import { RATGEBER_FAQ } from '@/components/ratgeber/faqData'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbListJsonLd } from '@/lib/breadcrumb'
import { companyName, siteUrl } from '@/constant/routes'

const PAGE_DESCRIPTION =
  'Im Vintage Ratgeber findest du Artikel über Vintage Kleidung, Second Hand, nachhaltige Mode, Größentabellen, Pflegetipps, Marken-Guides und Dekaden wie 80er, 90er und 2000er.'

export const metadata: Metadata = {
  title: 'Vintage Ratgeber – Second Hand & nachhaltige Mode',
  description: PAGE_DESCRIPTION,
  keywords: 'Vintage, Vintage Kleidung, Second Hand, Secondhand, nachhaltige Mode, Vintage Ratgeber, Vintage Guide, Pflegetipps, Größen, Marken, 80er, 90er, 2000er, Streetwear, Workwear, Outdoor',
  robots: 'index, follow',
  alternates: { canonical: `${siteUrl}/ratgeber` },
  openGraph: {
    title: 'Vintage Ratgeber – Second Hand & nachhaltige Mode',
    description: 'Guides zu Vintage Mode, Second Hand, Pflege, Größen, Marken und nachhaltigem Shopping – alles an einem Ort.',
    type: 'website',
    url: `${siteUrl}/ratgeber`,
    images: ['https://vintagefinder.b-cdn.net/og/vintage-ratgeber.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vintage Ratgeber – Second Hand & nachhaltige Mode',
    description: 'Alles über Vintage Kleidung, Second Hand, nachhaltige Mode und Pflegetipps in einem Ratgeber gesammelt.',
  },
}

export default async function RatgeberIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const rawQ = (await searchParams).q
  const q = (Array.isArray(rawQ) ? rawQ[0] : rawQ)?.trim() ?? ''

  const [allCategories, highlightSection, counts, results, guideSlugs] = await Promise.all([
    getGuideCategories(),
    q ? Promise.resolve(null) : getHighlightSectionByPlacement('ratgeber_hero'),
    q ? Promise.resolve({} as Record<number, number>) : getGuideCountsByCategory(),
    q ? searchGuides(q) : Promise.resolve([]),
    getPublishedGuideSlugs(),
  ])
  const categoryTree = withCategoryHrefs(buildCategoryTree(allCategories), guideSlugs)

  // No `ratgeber_hero` section in the CMS → show the newest articles instead.
  const latest = !q && !highlightSection?.featuredGuide ? await getLatestHighlightGuides(5) : []
  const featuredGuide = highlightSection?.featuredGuide ?? latest[0] ?? null
  const relatedGuides = highlightSection?.featuredGuide ? highlightSection.guides : latest.slice(1)

  const themen = categoryTree
    .map((category) => ({
      name: category.name,
      href: category.href ?? `/ratgeber/${guideCategoryPath(category)}`,
      count: countWithChildren(category, counts),
    }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 7)

  const totalGuides = Object.values(counts).reduce((sum, n) => sum + n, 0)
  const pageUrl = `${siteUrl}/ratgeber`

  // One @graph: the overview as CollectionPage (topics as ItemList), its
  // breadcrumb and the visible FAQ. Search-result views (?q=) are
  // canonicalised to /ratgeber and get no extra markup.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: 'Vintage Ratgeber',
        description: PAGE_DESCRIPTION,
        inLanguage: 'de-DE',
        isPartOf: { '@type': 'WebSite', name: companyName, url: siteUrl },
        publisher: { '@type': 'Organization', name: companyName, url: siteUrl },
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Themen im Vintage Ratgeber',
          numberOfItems: categoryTree.length,
          itemListElement: categoryTree.map((category, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: category.name,
            url: `${siteUrl}${category.href ?? `/ratgeber/${guideCategoryPath(category)}`}`,
          })),
        },
      },
      {
        ...breadcrumbListJsonLd([
          { label: 'Start', href: '/' },
          { label: 'Ratgeber', href: '/ratgeber' },
        ]),
        '@context': undefined,
        '@id': `${pageUrl}#breadcrumb`,
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: RATGEBER_FAQ.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer, url: `${siteUrl}${item.href}` },
        })),
      },
    ],
  }

  return (
    <>
      {!q && <JsonLd data={jsonLd} />}
      <RatgeberSearchHero query={q} />

      <main className="mx-auto xl:container px-4 pt-12 pb-20">
        {q ? (
          <section id="ergebnisse">
            <MagazinSectionHead title={`Ergebnisse für „${q}“`} href="/ratgeber" linkLabel="Suche zurücksetzen" />
            <p className="mt-4 text-sm text-vintage-darkGray/60">{results.length} Artikel gefunden</p>
            {results.length > 0 ? (
              <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((guide) => (
                  <GuideCard key={guide.id} guide={guide} />
                ))}
              </div>
            ) : (
              <p className="mt-8 max-w-2xl text-lg text-vintage-darkGray/70">
                Zu „{q}“ haben wir leider noch keinen Artikel. Probier einen anderen Begriff oder stöbere in den{' '}
                <Link href="/ratgeber#themen" className="font-medium text-vintage-primary hover:underline">
                  Themen
                </Link>
                .
              </p>
            )}
          </section>
        ) : (
          <div className="space-y-24">
            {featuredGuide && (
              <RatgeberHeroSection
                featuredGuide={featuredGuide}
                relatedGuides={relatedGuides}
                section={highlightSection?.section}
                themen={themen.length > 0 ? themen : undefined}
                allHref="#themen"
                className=""
              />
            )}

            <RatgeberTopicGrid categoryTree={categoryTree} counts={counts} />

            <RatgeberFaq />

            <section className="max-w-3xl">
              <h2 className="text-2xl font-bold tracking-tight text-vintage-darkGray">Über den Vintage Ratgeber</h2>
              <div className="mt-4 space-y-4 leading-relaxed text-vintage-darkGray/80">
                <p>
                  <strong>
                    Der Vintage Ratgeber von {companyName} erklärt, wie du echte Vintage-Kleidung erkennst, datierst,
                    richtig kaufst und pflegst.
                  </strong>{' '}
                  {totalGuides > 0 ? `${totalGuides} Guides in ${categoryTree.length} Themen` : 'Unsere Guides'} decken
                  Grundlagen, Marken, Dekaden, Größen, Pflege, Fälschungen und nachhaltigen Konsum ab – kostenlos und ohne
                  Anmeldung.
                </p>
                <p>
                  Vintage bezeichnet Kleidung, die mindestens rund 20 Jahre alt ist. Retro ist neu produzierte Mode im
                  Stil früherer Jahrzehnte, Second Hand jede gebrauchte Kleidung. Im Ratgeber findest du Marken-Guides
                  zu Labels wie Nike, Adidas, The North Face, Levi&apos;s oder Carhartt mit Tag-Historie und
                  Erkennungsmerkmalen, Dekaden-Guides zu den 80ern, 90ern und 2000ern sowie praktische Anleitungen zu
                  Größen &amp; Maßen und Pflege &amp; Reparatur.
                </p>
                <p>
                  Die Guides schreibt die {companyName}-Redaktion. {companyName} bündelt Vintage-Kleidung unabhängiger
                  Vintage-Shops aus Deutschland – das Wissen aus dem Ratgeber hilft dir, Stücke dort sicher
                  einzuschätzen. Der Ratgeber wird laufend erweitert und aktualisiert.
                </p>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  )
}
