import { describe, it, expect } from 'vitest';
import { resolveGuideSlug, ratgeberHref, withCategoryHrefs, withChainHrefs } from '../src/lib/guideLinks';

const guides = new Set([
  '90er',
  'was-ist-vintage',
  'carhartt-vintage-guide',
  'marken/vintage-sizing-guide',
  'marken/adidas-vintage-guide',
  'klassiker/jeansjacke',
  'vintage-shops',
  'vintage-shops/hamburg',
]);

describe('resolveGuideSlug', () => {
  it('keeps an exact guide slug', () => {
    expect(resolveGuideSlug('90er', guides)).toBe('90er');
    expect(resolveGuideSlug('vintage-shops/hamburg', guides)).toBe('vintage-shops/hamburg');
  });

  it('maps category-path variants to the guide via the last segment', () => {
    expect(resolveGuideSlug('dekaden/90er', guides)).toBe('90er');
    expect(resolveGuideSlug('marken/carhartt-vintage-guide', guides)).toBe('carhartt-vintage-guide');
    expect(resolveGuideSlug('shopping/vintage-shops', guides)).toBe('vintage-shops');
  });

  it('maps a unique slug suffix', () => {
    expect(resolveGuideSlug('grundlagen/vintage-sizing-guide', guides)).toBe('marken/vintage-sizing-guide');
  });

  it('returns null for real categories', () => {
    expect(resolveGuideSlug('dekaden', guides)).toBeNull();
    expect(resolveGuideSlug('', guides)).toBeNull();
  });
});

describe('withCategoryHrefs', () => {
  it('links guide leaves to the canonical guide URL and categories to their path', () => {
    type Node = { slug: string; href?: string; children?: Node[] };
    const tree: Node[] = [
      { slug: 'dekaden', children: [{ slug: '90er' }] },
      { slug: 'marken', children: [{ slug: 'marken/adidas-vintage-guide' }] },
      { slug: 'klassiker', children: [{ slug: 'jeansjacke' }] },
    ];
    const result = withCategoryHrefs(tree, guides);
    expect(result.map((c) => c.href)).toEqual(['/ratgeber/dekaden', '/ratgeber/marken', '/ratgeber/klassiker']);
    expect(result.map((c) => c.children?.[0].href)).toEqual([
      '/ratgeber/90er',
      '/ratgeber/marken/adidas-vintage-guide',
      '/ratgeber/klassiker/jeansjacke',
    ]);
  });
});

describe('withChainHrefs', () => {
  it('builds breadcrumb hrefs along the chain', () => {
    const chain = [{ slug: 'shopping' }, { slug: 'vintage-shops' }];
    expect(withChainHrefs(chain, guides).map((c) => c.href)).toEqual(['/ratgeber/shopping', '/ratgeber/vintage-shops']);
  });

  it('uses the path for non-guide categories', () => {
    expect(ratgeberHref('dekaden', guides)).toBe('/ratgeber/dekaden');
  });
});
