import { describe, it, expect } from 'vitest';
import { replaceBrandInText, replaceBrandInUrl, toAbsoluteCanonical } from '../src/lib/brandPlaceholder';

const levis = { slug: 'levis', name: "Levi's" };

describe('replaceBrandInText', () => {
  it('uses the display name in copy', () => {
    expect(replaceBrandInText('{brand} Vintage Jeans', levis)).toBe("Levi's Vintage Jeans");
  });

  it('uses the slug inside href attributes and the name in link text', () => {
    expect(replaceBrandInText('<a href="/vintage/{brand}/hosen">{brand} Hosen</a>', levis)).toBe(
      '<a href="/vintage/levis/hosen">Levi\'s Hosen</a>'
    );
    expect(replaceBrandInText("<a href='/vintage/{brand}'>x</a>", levis)).toBe("<a href='/vintage/levis'>x</a>");
  });

  it('passes non-strings through', () => {
    expect(replaceBrandInText(undefined, levis)).toBeUndefined();
  });
});

describe('replaceBrandInUrl', () => {
  it('uses the slug', () => {
    expect(replaceBrandInUrl('/vintage/{brand}/trainingsjacken', levis)).toBe('/vintage/levis/trainingsjacken');
  });
});

describe('toAbsoluteCanonical', () => {
  const site = 'https://vintagefindr.de';

  it('prefixes paths with the site URL', () => {
    expect(toAbsoluteCanonical(site, '/vintage/adidas', '/x')).toBe('https://vintagefindr.de/vintage/adidas');
  });

  it('keeps full URLs instead of prefixing them twice', () => {
    expect(toAbsoluteCanonical(site, 'https://vintagefindr.de/vintage/adidas/trainingsjacken', '/x')).toBe(
      'https://vintagefindr.de/vintage/adidas/trainingsjacken'
    );
  });

  it('falls back to the current path when empty', () => {
    expect(toAbsoluteCanonical(site, null, '/vintage/levis/hosen/jeans')).toBe('https://vintagefindr.de/vintage/levis/hosen/jeans');
    expect(toAbsoluteCanonical(site, '  ', '/vintage/a')).toBe('https://vintagefindr.de/vintage/a');
  });
});
