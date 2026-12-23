/**
 * User-agent based bot detection, shared by `proxy.ts` (cheap early exit for
 * bots on `/go/*`) and `go-redirect.ts` (click tracking). Edge-safe: no Node
 * or Next.js server imports.
 */
const BOT_PATTERNS = [
  /bot/i,
  /crawler/i,
  /spider/i,
  /scraper/i,
  /curl/i,
  /wget/i,
  /python/i,
  /java(?!script)/i,
  /go-http-client/i,
  /axios/i,
  /postman/i,
  /insomnia/i,
  /headless/i,
  /phantom/i,
  /selenium/i,
  /playwright/i,
  /puppeteer/i,
  /facebookexternalhit/i,
]

export function isBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true
  if (userAgent.length < 10) return true
  return BOT_PATTERNS.some((pattern) => pattern.test(userAgent))
}
