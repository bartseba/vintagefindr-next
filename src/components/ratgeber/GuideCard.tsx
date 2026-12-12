import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import type { Guide } from '@/lib/directus'

function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function GuideCard({ guide }: { guide: Guide }) {
  const date = formatDate(guide.published_at)

  return (
    <Link href={`/ratgeber/${guide.slug}`} className="group flex flex-col">
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-vintage-silverGray">
        {guide.hero_image ? (
          // eslint-disable-next-line @next/next/no-img-element -- external Directus/Bunny image hosts, next/image adoption deferred (see migration plan problem #7)
          <img
            src={guide.hero_image}
            alt={guide.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <BookOpen aria-hidden="true" className="h-10 w-10 text-vintage-darkGray/30" />
        )}
      </div>

      {guide.tag_slugs && guide.tag_slugs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {guide.tag_slugs.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs font-semibold uppercase tracking-wider text-vintage-primary"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <h3 className="mt-2 text-xl font-semibold leading-snug text-vintage-darkGray group-hover:text-vintage-primary">
        {guide.title}
      </h3>
      {guide.excerpt && (
        <p className="mt-2 line-clamp-3 text-vintage-darkGray/70 leading-relaxed">
          {guide.excerpt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
        </p>
      )}
      {date && <p className="mt-3 text-sm text-vintage-darkGray/60">{date}</p>}
    </Link>
  )
}
