import { getPlatformSetting } from '@/lib/supabase/public'
import { VendorRegisterForm } from '@/components/auth/VendorRegisterForm'
import { isClickCreditsEnabled } from '@/lib/clickCredits'

export default async function VendorRegisterPage() {
  const setting = await getPlatformSetting('vendor_starter_clicks')
  let starterClicks = 150
  if (setting) {
    const parsed = parseInt(setting)
    if (!Number.isNaN(parsed)) {
      starterClicks = parsed
    }
  }

  return <VendorRegisterForm starterClicks={starterClicks} creditsEnabled={await isClickCreditsEnabled()} />
}
