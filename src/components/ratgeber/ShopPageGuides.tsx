import { MagazinSectionHead } from '@/components/RatgeberHeroSection'
import { GuideCard } from '@/components/ratgeber/GuideCard'
import type { Guide } from '@/lib/directus'

/**
 * "Passend dazu im Ratgeber" on `/vintage/…` shop pages: links the brand,
 * category or decade guide that fits the page (see `guidesForShopPage`).
 */
export function ShopPageGuides({ guides }: { guides: Guide[] }) {
  if (guides.length === 0) return null

  return (
    <section className="xl:container xl:m-auto px-4 lg:px-0 my-16" aria-labelledby="shop-page-guides">
      <div id="shop-page-guides">
        <MagazinSectionHead title="Passend dazu im Ratgeber" href="/ratgeber" linkLabel="Alle Guides" />
      </div>
      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        {guides.map((guide) => (
          <GuideCard key={guide.id} guide={guide} />
        ))}
      </div>
    </section>
  )
}
