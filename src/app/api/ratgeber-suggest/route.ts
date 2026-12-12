import { NextResponse, type NextRequest } from 'next/server'
import { rateLimit, RATE_LIMITS } from '@/lib/rateLimit'
import { suggestGuides } from '@/lib/directus'

/** Autosuggest for the `/ratgeber` search hero: `GET ?q=…` → guide titles. */
export async function GET(request: NextRequest) {
  const rateLimitResponse = await rateLimit(request, RATE_LIMITS.relaxed, 'ratgeber-suggest')
  if (rateLimitResponse) return rateLimitResponse

  const q = (request.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 80)
  if (q.length < 2) return NextResponse.json({ suggestions: [] })

  const suggestions = await suggestGuides(q)
  return NextResponse.json(
    { suggestions },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  )
}
