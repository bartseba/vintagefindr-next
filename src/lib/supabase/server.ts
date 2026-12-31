import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

/**
 * Server-side Supabase client for use in Server Components, Route Handlers,
 * and Server Actions.
 *
 * This replaces the two duplicated Remix implementations
 * (app/lib/auth.server.ts and app/lib/supabase.server.ts), which each
 * hand-rolled cookie parsing. @supabase/ssr has first-class Next.js support
 * via next/headers, so there's no custom cookie adapter needed here.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEYS!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // setAll called from a Server Component - safe to ignore when
            // middleware is refreshing the session (see src/middleware.ts).
          }
        },
      },
    }
  )
}

/**
 * Service-role client for privileged server-side operations (admin actions,
 * bypassing RLS). Never expose this client or its key to the browser.
 */
export function createSupabaseAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEYS!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

let cachedAdminClient: ReturnType<typeof createSupabaseAdminClient> | null = null

/**
 * Cached service-role client, or null when SUPABASE_URL / SUPABASE_SECRET_KEYS
 * are not configured. Used for RPCs that are no longer executable by the
 * anon role (track_product_click, track_product_impression, insert_audit_log,
 * get_audit_logs) — see supabase/sql/2026-12-31_security_definer_phase_b.sql.
 */
export function getSupabaseAdminClientOrNull() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEYS) return null
  cachedAdminClient ??= createSupabaseAdminClient()
  return cachedAdminClient
}
