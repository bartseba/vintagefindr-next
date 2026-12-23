import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import type { Guide } from '@/lib/directus'

/**
 * "Passend dazu im Ratgeber" on `/vintage/…` shop pages: links the brand,
 * category or decade guide that fits the page (see `guidesForShopPage`).
 * Compact text teasers instead of `GuideCard`: most guides have no hero
 * image, and a lone 16:10 placeholder dominated the bottom of shop pages.
 */
export function ShopPageGuides({ guides }: { guides: Guide[] }) {
  if (guides.length === 0) return null

  return (
    <section className="bg-white" aria-labelledby="shop-page-guides">
      <div className="xl:container mx-auto px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 id="shop-page-guides" className="font-playfair text-2xl text-vintage-darkGray">
            Passend dazu im Ratgeber
          </h2>
          <Link href="/ratgeber" className="text-sm font-medium text-vintage-primary hover:underline">
            Alle Guides
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {guides.map((guide) => (
            <Link
              key={guide.id}
              href={`/ratgeber/${guide.slug}`}
              className="group flex gap-4 rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-vintage-primary/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-vintage-lightBlue">
                <BookOpen aria-hidden="true" className="h-6 w-6 text-vintage-primary" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold leading-snug text-vintage-darkGray group-hover:text-vintage-primary">
                  {guide.title}
                </span>
                {guide.excerpt && (
                  <span className="mt-1 line-clamp-2 text-sm text-vintage-darkGray/70">
                    {guide.excerpt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
                  </span>
                )}
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-vintage-primary">
                  Guide lesen <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
