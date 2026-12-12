'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import type { GuideSuggestion } from '@/lib/directus'

const MIN_CHARS = 2
const DEBOUNCE_MS = 200

/** Search field of the `/ratgeber` hero with a debounced guide-title autosuggest. */
export function RatgeberSearchInput({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter()
  const listId = useId()
  const wrapperRef = useRef<HTMLFormElement>(null)
  const [value, setValue] = useState(initialQuery)
  const [suggestions, setSuggestions] = useState<GuideSuggestion[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const q = value.trim()
  // Rows: guide suggestions + trailing "show all results" row.
  const rowCount = suggestions.length + 1
  const showDropdown = open && q.length >= MIN_CHARS

  useEffect(() => {
    // Below MIN_CHARS the dropdown is hidden via `showDropdown`; stale
    // suggestions are replaced by the next fetch.
    if (q.length < MIN_CHARS) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/ratgeber-suggest?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        if (!res.ok) return
        const data: { suggestions: GuideSuggestion[] } = await res.json()
        setSuggestions(data.suggestions)
        setActive(-1)
      } catch {
        // aborted or network error — keep previous suggestions
      }
    }, DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [q])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const go = (index: number) => {
    setOpen(false)
    if (index >= 0 && index < suggestions.length) {
      router.push(`/ratgeber/${suggestions[index].slug}`)
    } else if (q) {
      router.push(`/ratgeber?q=${encodeURIComponent(q)}`)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % rowCount)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i <= 0 ? rowCount - 1 : i - 1))
    } else if (e.key === 'Escape') {
      setOpen(false)
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      go(active)
    }
  }

  return (
    <form
      ref={wrapperRef}
      action="/ratgeber"
      method="get"
      role="search"
      onSubmit={() => setOpen(false)}
      className="relative mx-auto mt-10 md:mt-14 max-w-4xl text-left"
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-6 md:left-8 top-8 md:top-10 -translate-y-1/2 h-5 w-5 md:h-6 md:w-6 text-vintage-darkGray/50 z-10"
      />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showDropdown && active >= 0 ? `${listId}-${active}` : undefined}
        aria-label="Ratgeber durchsuchen"
        placeholder="Frag den Ratgeber, z. B. „Nike Tags“…"
        className="w-full rounded-xl border border-gray-200 bg-white py-4 md:py-6 pl-14 md:pl-20 pr-6 text-base md:text-xl text-vintage-darkGray placeholder:text-vintage-darkGray/50 shadow-lg shadow-vintage-primary/10 outline-none transition focus:border-vintage-primary/50 focus:ring-4 focus:ring-vintage-primary/10"
      />

      {showDropdown && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl shadow-vintage-primary/10"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={active === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(i)}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-4 px-5 md:px-8 py-3 ${active === i ? 'bg-vintage-lightBlue' : ''}`}
            >
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-vintage-silverGray">
                {/* eslint-disable-next-line @next/next/no-img-element -- external Directus/Bunny image hosts, next/image adoption deferred (see migration plan problem #7) */}
                <img
                  src={s.thumbUrl ?? 'https://vintagefinder.b-cdn.net/icon/blog-logo.jpg?class=thumbnail'}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <span className="text-vintage-darkGray md:text-lg leading-snug">{s.title}</span>
            </li>
          ))}
          <li
            id={`${listId}-${suggestions.length}`}
            role="option"
            aria-selected={active === suggestions.length}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => go(suggestions.length)}
            onMouseEnter={() => setActive(suggestions.length)}
            className={`flex cursor-pointer items-center gap-4 px-5 md:px-8 py-3 text-vintage-primary font-medium ${
              suggestions.length > 0 ? 'border-t border-gray-100' : ''
            } ${active === suggestions.length ? 'bg-vintage-lightBlue' : ''}`}
          >
            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
            Alle Ergebnisse für „{q}“ anzeigen
          </li>
        </ul>
      )}
    </form>
  )
}
