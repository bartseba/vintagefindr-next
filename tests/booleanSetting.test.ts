import { describe, it, expect } from 'vitest';
import { parseBooleanSetting } from '../src/lib/booleanSetting';

describe('parseBooleanSetting', () => {
  it('reads JSON booleans', () => {
    expect(parseBooleanSetting('true')).toBe(true);
    expect(parseBooleanSetting('false')).toBe(false);
  });

  it('reads JSON-encoded strings', () => {
    expect(parseBooleanSetting('"true"')).toBe(true);
    expect(parseBooleanSetting('"false"', true)).toBe(false);
  });

  it('falls back (default false) for missing or unreadable values', () => {
    expect(parseBooleanSetting(null)).toBe(false);
    expect(parseBooleanSetting(undefined)).toBe(false);
    expect(parseBooleanSetting('')).toBe(false);
    expect(parseBooleanSetting('{broken')).toBe(false);
    expect(parseBooleanSetting('1')).toBe(false);
  });

  it('honours an explicit fallback', () => {
    expect(parseBooleanSetting(null, true)).toBe(true);
  });
});
