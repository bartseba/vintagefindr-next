import { describe, expect, it } from 'vitest'
import { legacyVintagePath } from '../src/lib/legacyRedirects'

describe('legacyVintagePath', () => {
  it('maps old brand × category paths from the GSC 404 report', () => {
    expect(legacyVintagePath(['nike', 'fleece', 'sweatshirt'])).toBe('/vintage/nike/oberteile/fleece/sweatshirt')
    expect(legacyVintagePath(['champion', 'pullover', 'hoodies'])).toBe('/vintage/champion/oberteile/hoodie')
    expect(legacyVintagePath(['fila', 'oberteile', 'polos', 'sport'])).toBe('/vintage/fila/oberteile/polos')
    expect(legacyVintagePath(['salomon', 'oberteile', 'shirts', 'longsleeves'])).toBe('/vintage/salomon/oberteile/longsleeves')
    expect(legacyVintagePath(['reebok', 'sport', 'fussballtrikots'])).toBe('/vintage/reebok/trikots')
    expect(legacyVintagePath(['gucci', 'workwear', 'cargo'])).toBe('/vintage/gucci/workwear/hosen')
    expect(legacyVintagePath(['lacoste', 'oversized'])).toBe('/vintage/lacoste/oberteile/oversized')
  })

  it('sends brand × schuhe to the brand page', () => {
    expect(legacyVintagePath(['dickies', 'schuhe'])).toBe('/vintage/dickies')
  })

  it('maps the remaining old shapes', () => {
    expect(legacyVintagePath(['adidas', 'oberteile'])).toBe('/vintage/adidas')
    expect(legacyVintagePath(['columbia', 'westen'])).toBe('/vintage/columbia/jacken/westen')
    expect(legacyVintagePath(['new-drop'])).toBe('/vintage/neuester-drop')
    expect(legacyVintagePath(['brands', 'ellesse'])).toBe('/vintage/ellesse')
  })

  it('maps old paths without a brand', () => {
    expect(legacyVintagePath(['hemden'])).toBe('/vintage/oberteile/hemden')
    expect(legacyVintagePath(['oberteile', 'polos', 'sport'])).toBe('/vintage/oberteile/polos')
    expect(legacyVintagePath(['sport', 'fussballtrikots'])).toBe('/vintage/trikots')
  })

  it('is case-insensitive', () => {
    expect(legacyVintagePath(['Nike', 'Shirts'])).toBe('/vintage/nike/oberteile/shirts')
  })

  it('returns null for unknown paths and current paths', () => {
    expect(legacyVintagePath(['nike', 'irgendwas'])).toBeNull()
    expect(legacyVintagePath(['hosen', 'jeans'])).toBeNull()
    expect(legacyVintagePath(['nike', 'oberteile', 'polos'])).toBeNull()
    expect(legacyVintagePath(['schuhe'])).toBeNull()
    expect(legacyVintagePath([])).toBeNull()
  })
})
