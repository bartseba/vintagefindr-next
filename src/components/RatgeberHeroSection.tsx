import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck } from "lucide-react";
import type { HighlightGuide, HighlightSection } from "@/lib/directus";

export interface RatgeberThema {
  name: string;
  href: string | null;
  count?: number;
}

interface RatgeberHeroSectionProps {
  featuredGuide: HighlightGuide | null;
  relatedGuides: HighlightGuide[];
  /** Highlight-section record — drives the CTA banner when `cta_url` is set. */
  section?: HighlightSection | null;
  /** Themen chips; when omitted they are derived from the guides' tags. */
  themen?: RatgeberThema[];
  /** Target of the "Alle Artikel" link in the section head. */
  allHref?: string;
  title?: string;
  /** Outer spacing; the homepage stacks sections with a bottom margin. */
  className?: string;
}

// Tag slugs that map to real shop categories — link out to the shop, everything else
// renders as a plain (non-clickable) label.
const SHOP_CATEGORY_SLUGS: Record<string, string> = {
  jacken: "/vintage/jacken",
  sneaker: "/vintage/sneaker",
  y2k: "/vintage/y2k",
  workwear: "/vintage/workwear",
  trikots: "/vintage/trikots",
  fleece: "/vintage/oberteile/fleece",
};

function plainText(html: string, maxLength?: number): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!maxLength || text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" });
}

function meta(guide: HighlightGuide, long = false): string {
  return [formatDate(guide.publishedAt), `${guide.readingMinutes} Min.${long ? " Lesezeit" : ""}`]
    .filter(Boolean)
    .join(" · ");
}

function themenFromTags(guides: HighlightGuide[]): RatgeberThema[] {
  const seen = new Set<string>();
  const themen: RatgeberThema[] = [];
  for (const guide of guides) {
    for (const tag of guide.tags ?? []) {
      if (seen.has(tag.slug)) continue;
      seen.add(tag.slug);
      themen.push({ name: tag.name, href: SHOP_CATEGORY_SLUGS[tag.slug] ?? null });
      if (themen.length >= 7) return themen;
    }
  }
  return themen;
}

export function MagazinSectionHead({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b-2 border-vintage-darkGray pb-4">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-vintage-darkGray">{title}</h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1.5 font-medium text-vintage-primary hover:underline"
        >
          {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function RatgeberHeroSection({
  featuredGuide,
  relatedGuides,
  section,
  themen,
  allHref = "/ratgeber",
  title = "Neu im Ratgeber",
  className = "mb-[90px]",
}: RatgeberHeroSectionProps) {
  const related = relatedGuides.slice(0, 4);
  const chips = themen ?? themenFromTags(featuredGuide ? [featuredGuide, ...related] : related);

  if (!featuredGuide && related.length === 0) {
    return null;
  }

  return (
    <section className={`xl:container mx-auto w-full xl:p-0 ${className}`}>
      <MagazinSectionHead title={title} href={allHref} linkLabel="Alle Artikel" />

      <div className={`mt-8 grid gap-10 ${featuredGuide && related.length > 0 ? "lg:grid-cols-[1.4fr_1fr]" : ""}`}>
        {featuredGuide && (
          <article>
            <Link href={`/ratgeber/${featuredGuide.slug}`} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-br from-vintage-primary to-vintage-darkGray">
                {featuredGuide.heroImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- external Directus/Bunny image hosts, next/image adoption deferred (see migration plan problem #7)
                  <img
                    src={featuredGuide.heroImageUrl}
                    alt={featuredGuide.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    loading="lazy"
                  />
                ) : (
                  <GraduationCap
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 text-white/20"
                  />
                )}
                {featuredGuide.categoryName && (
                  <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-vintage-darkGray">
                    {featuredGuide.categoryName}
                  </span>
                )}
              </div>

              <h3 className="mt-6 text-2xl md:text-4xl font-bold leading-tight tracking-tight text-vintage-darkGray group-hover:text-vintage-primary">
                {featuredGuide.title}
              </h3>
            </Link>
            {featuredGuide.excerpt && (
              <p className="mt-3 text-lg leading-relaxed text-vintage-darkGray/70">
                {plainText(featuredGuide.excerpt, 220)}
              </p>
            )}
            <p className="mt-3 text-sm text-vintage-darkGray/60">{meta(featuredGuide, true)}</p>
          </article>
        )}

        {related.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {related.map((guide) => (
              <li key={guide.id} className="py-5 first:pt-0">
                <Link href={`/ratgeber/${guide.slug}`} className="group flex items-start gap-5">
                  <div className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-vintage-silverGray">
                    {guide.heroImageThumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- external Directus/Bunny image hosts, next/image adoption deferred (see migration plan problem #7)
                      <img
                        src={guide.heroImageThumbUrl}
                        alt={guide.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <BookOpen aria-hidden="true" className="h-7 w-7 text-vintage-darkGray/40" />
                    )}
                  </div>
                  <div className="min-w-0">
                    {guide.categoryName && (
                      <p className="text-xs font-semibold uppercase tracking-wider text-vintage-primary">
                        {guide.categoryName}
                      </p>
                    )}
                    <p className="mt-1 text-lg font-semibold leading-snug text-vintage-darkGray group-hover:text-vintage-primary">
                      {guide.title}
                    </p>
                    <p className="mt-1.5 text-sm text-vintage-darkGray/60">{meta(guide)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {chips.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-6">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-vintage-darkGray/50">
            Themen
          </span>
          {chips.map((thema) => {
            const label = thema.count != null ? `${thema.name} · ${thema.count}` : thema.name;
            return thema.href ? (
              <Link
                key={thema.name}
                href={thema.href}
                className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm text-vintage-darkGray transition hover:border-vintage-primary/40 hover:text-vintage-primary"
              >
                {label}
              </Link>
            ) : (
              <span
                key={thema.name}
                className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm text-vintage-darkGray/70"
              >
                {label}
              </span>
            );
          })}
        </div>
      )}

      {section?.cta_url && (
        <div className="mt-12 flex flex-col gap-6 rounded-2xl bg-vintage-lightBlue p-6 md:flex-row md:items-center md:p-10">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-vintage-primary text-white md:h-16 md:w-16">
            <ShieldCheck aria-hidden="true" className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-xl md:text-2xl font-semibold text-vintage-darkGray">{section.title}</p>
            {section.subtitle && <p className="mt-1 text-vintage-darkGray/70">{plainText(section.subtitle)}</p>}
          </div>
          <Link
            href={section.cta_url}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-vintage-primary px-7 py-3 font-semibold text-white transition hover:bg-vintage-hover"
          >
            {section.cta_label || "Guide lesen"}
          </Link>
        </div>
      )}
    </section>
  );
}
