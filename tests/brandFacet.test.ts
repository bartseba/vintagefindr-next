import { describe, it, expect } from 'vitest';
import { brandFacetValues, brandFacetFilter, brandFilterString, combineFilters } from '../src/lib/algolia/brandFacet';
import { buildConfigure } from '../src/lib/algolia/filterConfig';

describe('brandFacetValues', () => {
  it('adds the indexed name for Ralph Lauren', () => {
    expect(brandFacetValues('ralphlauren', 'Ralph Lauren')).toEqual(['ralphlauren', 'Ralph Lauren', 'Polo Ralph Lauren']);
  });

  it('keeps the slug when the display name differs from the index (Levis)', () => {
    expect(brandFacetValues('levis', "Levi's")).toEqual(['levis', "Levi's"]);
  });

  it('uses the display name when the slug has no spaces (The North Face)', () => {
    expect(brandFacetValues('thenorthface', 'The North Face')).toContain('The North Face');
  });

  it('drops case-insensitive duplicates and empty values', () => {
    expect(brandFacetValues('nike', 'Nike')).toEqual(['nike']);
    expect(brandFacetValues('nike', '  ')).toEqual(['nike']);
    expect(brandFacetValues(undefined, null)).toEqual([]);
  });
});

describe('brand filters', () => {
  it('builds one OR group for facetFilters', () => {
    expect(brandFacetFilter(['a', 'B c'])).toEqual([['brand:a', 'brand:B c']]);
    expect(brandFacetFilter([])).toEqual([]);
  });

  it('quotes values in the filters string', () => {
    expect(brandFilterString(['Polo Ralph Lauren', "Arc'teryx", 'Stüssy'])).toBe(
      `(brand:"Polo Ralph Lauren" OR brand:"Arc'teryx" OR brand:"Stüssy")`
    );
    expect(brandFilterString(['Say "hi"'])).toBe('(brand:"Say \\"hi\\"")');
    expect(brandFilterString([])).toBeUndefined();
  });

  it('AND-combines optional parts', () => {
    expect(combineFilters('category:"polos"', '(brand:"x")')).toBe('(category:"polos") AND ((brand:"x"))');
    expect(combineFilters(undefined, '(brand:"x")')).toBe('(brand:"x")');
    expect(combineFilters('category:"a" OR category:"b"', undefined)).toBe('category:"a" OR category:"b"');
    expect(combineFilters(undefined, '')).toBeUndefined();
  });

  it('does not nest an already AND-combined part (Algolia rejects that)', () => {
    const inner = combineFilters('category:"hosen" OR category:"jeans"', '(brand:"Carhartt" OR brand:"Dickies")');
    expect(combineFilters(inner, '(brand:"adidas")')).toBe(
      '(category:"hosen" OR category:"jeans") AND ((brand:"Carhartt" OR brand:"Dickies")) AND ((brand:"adidas"))'
    );
    // AND inside quotes or parentheses is not top level
    expect(combineFilters('brand:"A AND B"', 'category:"x"')).toBe('(brand:"A AND B") AND (category:"x")');
  });
});

describe('buildConfigure', () => {
  it('prefers brandValues over the slug', () => {
    expect(buildConfigure({ brand: 'ralphlauren', brandValues: ['ralphlauren', 'Polo Ralph Lauren'] })).toEqual([
      ['brand:ralphlauren', 'brand:Polo Ralph Lauren'],
    ]);
  });

  it('falls back to the slug without brandValues', () => {
    expect(buildConfigure({ brand: 'nike' })).toEqual([['brand:nike']]);
    expect(buildConfigure({})).toEqual([]);
  });
});
