/**
 * FAQ on the `/ratgeber` overview — rendered visibly (`RatgeberFaq`) and as
 * `FAQPage` JSON-LD from the same data, so both always match. Answers are
 * short, self-contained statements (quotable by search/AI answers) with a
 * link to the in-depth guide.
 */
export interface RatgeberFaqItem {
  question: string
  answer: string
  href: string
  linkLabel: string
}

export const RATGEBER_FAQ: RatgeberFaqItem[] = [
  {
    question: 'Ab wann ist Kleidung Vintage?',
    answer:
      'Als Faustregel gilt Kleidung als Vintage, wenn sie mindestens 20 Jahre alt ist. Stücke, die deutlich älter als 100 Jahre sind, bezeichnet man meist als antik. Gefragt sind heute vor allem Teile aus den 70ern, 80ern, 90ern und frühen 2000ern.',
    href: '/ratgeber/was-ist-vintage',
    linkLabel: 'Was ist Vintage?',
  },
  {
    question: 'Was ist der Unterschied zwischen Vintage, Retro und Second Hand?',
    answer:
      'Second Hand ist jede gebrauchte Kleidung – unabhängig vom Alter. Vintage ist gebrauchte Kleidung, die mindestens rund 20 Jahre alt ist. Retro ist dagegen neu produzierte Kleidung, die nur im Stil vergangener Jahrzehnte gestaltet ist.',
    href: '/ratgeber/was-ist-retro',
    linkLabel: 'Was ist Retro?',
  },
  {
    question: 'Wie erkenne ich echtes Vintage?',
    answer:
      'Die wichtigsten Hinweise liefern Etikett und Verarbeitung: Logo-Design und Aufbau des Labels, Herkunftsland, Pflegeetikett, Material sowie Nähte. Viele Marken haben ihre Tags über die Jahrzehnte mehrfach verändert, dadurch lassen sich Stücke recht genau datieren.',
    href: '/ratgeber/vintage-erkennen-guide',
    linkLabel: 'Vintage erkennen',
  },
  {
    question: 'Welche Größe passt bei Vintage-Kleidung?',
    answer:
      'Vintage-Größen fallen oft anders aus als heutige Größen, und amerikanische Marken sind häufig weiter geschnitten. Verlass dich deshalb nicht auf die Größe auf dem Etikett, sondern vergleiche die angegebenen Maße wie Brustbreite und Länge mit einem Teil, das dir gut passt.',
    href: '/ratgeber/marken/vintage-sizing-guide',
    linkLabel: 'Vintage Sizing Guide',
  },
  {
    question: 'Wie wasche ich Vintage-Kleidung richtig?',
    answer:
      'Wasche Vintage-Teile auf links, bei niedriger Temperatur (meist 30 °C) im Schonwaschgang und mit mildem Waschmittel. Verzichte auf den Trockner und lass die Kleidung an der Luft trocknen. Empfindliche Materialien wie Wolle wäschst du besser von Hand.',
    href: '/ratgeber/vintage-waschen-guide',
    linkLabel: 'Vintage richtig waschen',
  },
  {
    question: 'Wie erkenne ich gefälschte Vintage-Kleidung?',
    answer:
      'Fälschungen verraten sich oft durch unsaubere Logos und Stickereien, falsche oder nicht zur Epoche passende Etiketten, minderwertige Materialien und einen Preis, der zu gut ist, um wahr zu sein. Vergleiche Details immer mit gesicherten Originalen derselben Zeit.',
    href: '/ratgeber/faelschungen-erkennen',
    linkLabel: 'Fälschungen erkennen',
  },
]
