#!/usr/bin/env node
/**
 * Submits URLs to IndexNow (Bing, Yandex, Seznam, Naver …; Bing feeds
 * ChatGPT search and Copilot). Free, no account needed: ownership is proven
 * by the key file `public/<KEY>.txt`, served at https://vintagefindr.de/<KEY>.txt.
 *
 * Usage:
 *   node scripts/indexnow.mjs                 # every URL in the live sitemap
 *   node scripts/indexnow.mjs /ratgeber/90er https://vintagefindr.de/vintage/luxury
 *   node scripts/indexnow.mjs --dry-run       # only list what would be sent
 *
 * Only submit after a deploy, once the pages are live. IndexNow wants URLs
 * that changed; re-sending the whole sitemap now and then is fine, spamming
 * it on every run is not.
 */

const HOST = 'vintagefindr.de'
const ORIGIN = `https://${HOST}`
const KEY = '04eb57950bbfc55c0c1aeb91899c41c6'
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const MAX_URLS_PER_REQUEST = 10000

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const explicit = args.filter((arg) => !arg.startsWith('--'))

async function sitemapUrls() {
  const res = await fetch(`${ORIGIN}/sitemap.xml`)
  if (!res.ok) throw new Error(`sitemap.xml: HTTP ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim())
}

function normalize(url) {
  const absolute = url.startsWith('http') ? url : `${ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
  if (new URL(absolute).host !== HOST) throw new Error(`Nicht unsere Domain: ${url}`)
  return absolute
}

async function main() {
  const keyCheck = await fetch(KEY_LOCATION)
  const keyBody = keyCheck.ok ? (await keyCheck.text()).trim() : ''
  if (keyBody !== KEY) {
    throw new Error(`Key-Datei ${KEY_LOCATION} ist nicht live (HTTP ${keyCheck.status}). Erst deployen.`)
  }

  const urls = [...new Set((explicit.length ? explicit : await sitemapUrls()).map(normalize))]
  console.log(`${urls.length} URL(s)${dryRun ? ' (dry run)' : ''}`)
  if (dryRun) {
    urls.forEach((url) => console.log(`  ${url}`))
    return
  }

  for (let i = 0; i < urls.length; i += MAX_URLS_PER_REQUEST) {
    const urlList = urls.slice(i, i + MAX_URLS_PER_REQUEST)
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
    })
    // 200 = accepted, 202 = accepted, key validation pending
    console.log(`IndexNow: HTTP ${res.status} für ${urlList.length} URL(s)`)
    if (res.status >= 300) {
      console.error(await res.text())
      process.exitCode = 1
    }
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
