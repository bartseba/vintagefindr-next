import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { MagazinSectionHead } from '@/components/RatgeberHeroSection'
import { countWithChildren, guideCategoryPath, type GuideCategory } from '@/lib/directus'

function plainText(html: string | null | undefined, maxLength: number): string {
  const text = (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).replace(/\s+\S*$/, '') + '…'
}

/** `/ratgeber` overview: one tile per top-level guide category. */
export function RatgeberTopicGrid({
  categoryTree,
  counts,
}: {
  categoryTree: GuideCategory[]
  counts: Record<number, number>
}) {
  if (categoryTree.length === 0) return null

  return (
    <section id="themen" className="scroll-mt-24">
      <MagazinSectionHead title="Alle Themen" />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categoryTree.map((category) => {
          const path = guideCategoryPath(category)
          const total = countWithChildren(category, counts)
          const intro = plainText(category.intro_html, 120)
          const children = (category.children ?? []).slice(0, 3)

          return (
            <div
              key={category.id}
              className="group relative flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-vintage-primary/40 hover:shadow-lg hover:shadow-vintage-primary/10"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-xl font-bold text-vintage-darkGray group-hover:text-vintage-primary">
                  {/* Stretched link: the whole tile is clickable, sub-links sit above it */}
                  <Link href={category.href ?? `/ratgeber/${path}`} className="after:absolute after:inset-0">
                    {category.name}
                  </Link>
                </h3>
                {total > 0 && (
                  <span className="shrink-0 text-sm font-medium text-vintage-primary">
                    {total} Artikel
                  </span>
                )}
              </div>

              {intro && <p className="mt-3 text-vintage-darkGray/70 leading-relaxed">{intro}</p>}

              {children.length > 0 && (
                <ul className="relative mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {children.map((child) => (
                    <li key={child.id}>
                      <Link
                        href={child.href ?? `/ratgeber/${guideCategoryPath(child, path)}`}
                        className="text-vintage-darkGray/60 hover:text-vintage-primary hover:underline"
                      >
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-vintage-primary">
                Zum Thema <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
