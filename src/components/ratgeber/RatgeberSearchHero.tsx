import Link from 'next/link'
import { RatgeberSearchInput } from './RatgeberSearchInput'

// Chip label shown to the user → short search term actually sent. Directus'
// `search` is a plain `_contains` per field, so whole questions would rarely match.
const SUGGESTIONS: { label: string; query: string }[] = [
  { label: 'Ist das echt Vintage?', query: 'echt vintage' },
  { label: 'Welche Größe passt?', query: 'größe' },
  { label: 'Wie wasche ich Vintage?', query: 'waschen' },
  { label: 'Retro vs. Vintage', query: 'retro' },
]

export function RatgeberSearchHero({ query = '' }: { query?: string }) {
  return (
    <section className="w-full bg-gradient-to-b from-vintage-lightBlue via-vintage-silverGray to-white">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24 text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] text-vintage-darkGray">
          Was möchtest du über <span className="text-vintage-primary">Vintage</span> wissen?
        </h1>

        <RatgeberSearchInput key={query} initialQuery={query} />

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {SUGGESTIONS.map(({ label, query: q }) => (
            <Link
              key={label}
              href={`/ratgeber?q=${encodeURIComponent(q)}`}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2 text-sm md:text-base text-vintage-darkGray transition hover:border-vintage-primary/40 hover:text-vintage-primary"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
