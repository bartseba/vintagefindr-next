import { describe, it, expect } from 'vitest';
import { guidesForShopPage } from '../src/lib/shopPageGuides';

const guides = new Set([
  'marken/adidas-vintage-guide',
  'marken/nike-vintage-guide',
  'marken/the-north-face-vintage-guide',
  'carhartt-vintage-guide',
  'levis-501-505-guide',
  'vintage-hoodies-guide',
  'vintage-windbreaker-guide',
  'cargo-pants-guide',
  'trainings-jacken',
  '90er',
  'y2k',
]);

describe('guidesForShopPage', () => {
  it('links the brand guide on a brand page', () => {
    expect(guidesForShopPage(['adidas'], guides)).toEqual(['marken/adidas-vintage-guide']);
    expect(guidesForShopPage(['thenorthface'], guides)).toEqual(['marken/the-north-face-vintage-guide']);
    expect(guidesForShopPage(['carhartt'], guides)).toEqual(['carhartt-vintage-guide']);
    expect(guidesForShopPage(['levis'], guides)).toEqual(['levis-501-505-guide']);
  });

  it('adds the most specific category guide after the brand', () => {
    expect(guidesForShopPage(['adidas', 'oberteile', 'hoodie'], guides)).toEqual([
      'marken/adidas-vintage-guide',
      'vintage-hoodies-guide',
    ]);
  });

  it('works for category and decade pages without a brand', () => {
    expect(guidesForShopPage(['jacken', 'windbreaker'], guides)).toEqual(['vintage-windbreaker-guide']);
    expect(guidesForShopPage(['trainingsjacken'], guides)).toEqual(['trainings-jacken']);
    expect(guidesForShopPage(['90s'], guides)).toEqual(['90er']);
    expect(guidesForShopPage(['y2k', 'baggypants'], guides)).toEqual(['y2k']);
  });

  it('dedupes and skips guides that do not exist', () => {
    expect(guidesForShopPage(['levis', 'hosen', 'jeans'], guides)).toEqual(['levis-501-505-guide']);
    expect(guidesForShopPage(['burberry'], guides)).toEqual([]);
    expect(guidesForShopPage(['jacken', 'parka'], guides)).toEqual([]);
  });

  it('respects the limit', () => {
    expect(guidesForShopPage(['nike', 'hosen', 'cargo'], guides, 1)).toEqual(['marken/nike-vintage-guide']);
  });
});
