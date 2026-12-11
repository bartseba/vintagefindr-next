/**
 * Parses a `platform_settings.value` (stored as JSON text) into a boolean.
 * Anything that isn't clearly `true` — missing row, read error, garbage —
 * falls back to `fallback`. Kept free of server-only imports so it can be
 * unit-tested directly.
 */
export function parseBooleanSetting(raw: string | null | undefined, fallback = false): boolean {
  if (raw === null || raw === undefined) return fallback
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed === 'boolean') return parsed
    if (parsed === 'true') return true
    if (parsed === 'false') return false
  } catch {
    if (raw === 'true') return true
    if (raw === 'false') return false
  }
  return fallback
}
