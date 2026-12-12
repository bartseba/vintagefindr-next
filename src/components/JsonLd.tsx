import { headers } from 'next/headers'

/**
 * Renders a schema.org JSON-LD block with the request's CSP nonce (same
 * `x-nonce` header the root layout uses). `<` is escaped so CMS text can
 * never close the script tag early.
 */
export async function JsonLd({ data }: { data: Record<string, unknown> }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
