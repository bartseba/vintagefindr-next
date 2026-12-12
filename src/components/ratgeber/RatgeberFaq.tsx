import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { MagazinSectionHead } from '@/components/RatgeberHeroSection'
import { RATGEBER_FAQ } from './faqData'

/**
 * Native `<details>` accordion: no client JS, and the answers stay in the
 * HTML (crawlable) even while collapsed.
 */
export function RatgeberFaq() {
  return (
    <section id="faq" className="scroll-mt-24">
      <MagazinSectionHead title="Häufige Fragen zu Vintage" />
      <div className="mt-4 divide-y divide-gray-200">
        {RATGEBER_FAQ.map((item, index) => (
          <details key={item.question} className="group py-5" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg md:text-xl font-semibold text-vintage-darkGray hover:text-vintage-primary [&::-webkit-details-marker]:hidden">
              <h3>{item.question}</h3>
              <ChevronDown
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-vintage-darkGray/50 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 max-w-3xl leading-relaxed text-vintage-darkGray/80">
              <p>{item.answer}</p>
              <Link href={item.href} className="mt-2 inline-block font-medium text-vintage-primary hover:underline">
                Mehr dazu: {item.linkLabel} →
              </Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
