import { describe, it, expect } from 'vitest';
import { applyBrandPageOverride } from '../src/lib/brandPageOverride';

const template = {
  id: 54,
  h1: '{brand} Vintage Shorts – Denim, Cargo und Bermudas',
  intro_html: '<p>Vintage {brand} Shorts</p>',
  seo_title: '{brand} Vintage Shorts – Denim & Cargo',
  seo_description: 'Template description',
};

describe('applyBrandPageOverride', () => {
  it('returns the template unchanged without an override', () => {
    expect(applyBrandPageOverride(template, null)).toEqual(template);
    expect(applyBrandPageOverride(template, undefined)).toEqual(template);
  });

  it('replaces only the fields the override sets', () => {
    const out = applyBrandPageOverride(template, {
      seo_title: 'Vintage {brand} Shorts – Retro & Second Hand',
      h1: null,
      intro_html: '   ',
    });
    expect(out.seo_title).toBe('Vintage {brand} Shorts – Retro & Second Hand');
    expect(out.h1).toBe(template.h1);
    expect(out.intro_html).toBe(template.intro_html);
    expect(out.seo_description).toBe(template.seo_description);
    expect(out.id).toBe(54);
  });

  it('does not mutate the template', () => {
    applyBrandPageOverride(template, { h1: 'Neu' });
    expect(template.h1).toBe('{brand} Vintage Shorts – Denim, Cargo und Bermudas');
  });
});
