import { describe, expect, it } from 'vitest'
import { buildCategoryFilter, resolveListingFilter, categoryHrefOf } from '@/lib/algolia/filterConfig'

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

describe('resolveListingFilter', () => {
  it('uses the Directus config when any field is set', () => {
    expect(resolveListingFilter(['hosen', 'jeans'], [], { categories: ['jeans'] })).toEqual({ filter: 'category:"jeans"', query: undefined })
    expect(resolveListingFilter(['oberteile', 'longsleeves'], [], { categories: ['shirts'], query: ' Langarmshirt ' })).toEqual({
      filter: 'category:"shirts"',
      query: 'Langarmshirt',
    })
    expect(resolveListingFilter(['workwear', 'jacken'], [], { categories: ['jacken'], brands: ['Carhartt', 'Dickies'] })).toEqual({
      filter: '(category:"jacken") AND ((brand:"Carhartt" OR brand:"Dickies"))',
      query: undefined,
    })
    expect(resolveListingFilter(['workwear'], [], { brands: ['Carhartt'] }).filter).toBe('(brand:"Carhartt")')
  })

  it('keeps slug-based filters for top-level pages without config', () => {
    expect(resolveListingFilter(['jacken'], [], null)).toEqual({ filter: 'category:"jacken"' })
    expect(resolveListingFilter(['nike'], ['nike'], null)).toEqual({ filter: undefined })
    expect(resolveListingFilter(['nike', 'pullover'], ['nike'], { categories: [], brands: null, query: null }).filter).toBe(
      'category:"pullover" OR category:"hoodie" OR category:"sweatshirt"'
    )
  })

  it('matches nothing for unconfigured subpages instead of repeating the parent', () => {
    expect(resolveListingFilter(['hosen', 'cord'], [], null)).toEqual({ filter: 'category:"unconfigured:hosen/cord"' })
    expect(resolveListingFilter(['nike', 'hosen', 'cord'], ['nike'], null)).toEqual({ filter: 'category:"unconfigured:hosen/cord"' })
  })
})

describe('categoryHrefOf', () => {
  it('drops brand segments', () => {
    expect(categoryHrefOf(['nike', 'hosen', 'jeans'], ['nike'])).toBe('/vintage/hosen/jeans')
    expect(categoryHrefOf(['nike'], ['nike'])).toBeUndefined()
  })
})
