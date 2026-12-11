import 'server-only'
import { cache } from 'react'
import { getPlatformSetting } from '@/lib/supabase/public'
import { parseBooleanSetting } from '@/lib/booleanSetting'

/**
 * Global switch for the prepaid click-credit model (packages, Stripe
 * checkout, billing portal, credit warnings, credit deduction).
 *
 * Toggled by admins via the `click_credits_enabled` checkbox under
 * /admin/settings. Defaults to OFF (fail-closed): while VintageFindr is
 * free for all vendors, any read failure must keep packages hidden —
 * Shopify rejects the app (rule 1.2.1) if a merchant arriving from the
 * embedded app can reach off-platform (Stripe) billing.
 */
export const isClickCreditsEnabled = cache(async (): Promise<boolean> => {
  const raw = await getPlatformSetting('click_credits_enabled')
  return parseBooleanSetting(raw, false)
})
