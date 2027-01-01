import { describe, expect, it } from 'vitest'
import { buildCategoryFilter } from '@/lib/algolia/filterConfig'

describe('buildCategoryFilter', () => {
  it('expands umbrella pages into their indexed categories', () => {
    expect(buildCategoryFilter(['oberteile'], [])).toBe(
      'category:"shirts" OR category:"polos" OR category:"hemden" OR category:"hoodie" OR category:"knitwear"'
    )
    expect(buildCategoryFilter(['outerwear'], [])).toBe(
      'category:"jacken" OR category:"westen" OR category:"trainingsjacken"'
    )
  })

  it('keeps subpages of umbrella pages on their specific category', () => {
    expect(buildCategoryFilter(['oberteile', 'polos'], [])).toBe('category:"oberteile" OR category:"polos"')
  })

  it('leaves existing mappings and plain categories unchanged', () => {
    expect(buildCategoryFilter(['pullover', 'cardigans'], [])).toBe(
      'category:"pullover" OR category:"hoodie" OR category:"sweatshirt" OR category:"cardigans"'
    )
    expect(buildCategoryFilter(['jacken'], [])).toBe('category:"jacken"')
  })

  it('applies to brand pages too', () => {
    expect(buildCategoryFilter(['nike', 'outerwear'], ['nike'])).toBe(
      'category:"jacken" OR category:"westen" OR category:"trainingsjacken"'
    )
  })
})
