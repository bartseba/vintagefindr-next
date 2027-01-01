'use server'

import { createSupabaseServerClient } from '@/lib/supabase/server'
import { logAuditWithRequest } from '@/lib/audit'
import { getAllBrands } from '@/lib/directus'

type SupabaseServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>
type SuggestionType = 'brand' | 'category' | 'size'

export interface SuggestionActionResult {
  success?: boolean
  error?: string
}

/**
 * Ported from `admin.suggestions.tsx`'s `action`. That route checks admin
 * status via the `is_admin()` RPC directly, not `requireAdminAuth`'s
 * `user_roles` query — the same pre-existing inconsistency already
 * documented in sub-phase 7.1/7.7, preserved here rather than unified.
 */
export async function reviewSuggestion(
  suggestionId: string,
  suggestionType: SuggestionType,
  decision: 'approve' | 'reject'
): Promise<SuggestionActionResult> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: isAdminResult } = await supabase.rpc('is_admin', { user_uuid: user.id })
  if (isAdminResult !== true) {
    return { error: 'Forbidden' }
  }

  const tableName = `${suggestionType}_suggestions`
  const newStatus = decision === 'approve' ? 'approved' : 'rejected'

  try {
    const { error } = await supabase
      .from(tableName)
      .update({
        status: newStatus,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', suggestionId)

    if (error) throw error

    if (decision === 'approve') {
      await activateReadyProducts(supabase, suggestionType, suggestionId)
    }

    await logAuditWithRequest({
      userId: user.id,
      userEmail: user.email || '',
      actionType: decision === 'approve' ? 'approve' : 'reject',
      resourceType: 'suggestion',
      resourceId: suggestionId,
      oldValue: { status: 'pending' },
      newValue: { status: newStatus, type: suggestionType },
    })

    return { success: true }
  } catch (error) {
    console.error('Suggestion review error:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Activates every product that referenced this suggestion — but only once
 * none of its other suggestions (brand/category/size) is still pending, and
 * only if the import didn't mark it as draft or erroneous. Deliberately not
 * filtered on `has_pending_suggestions`: the CSV import never used to set
 * that flag (only the `pending-suggestions` tag). `is_active` only means
 * "product is ready": public visibility additionally requires the vendor to
 * be approved (RLS `is_product_publicly_visible` + `active_vendor_products`).
 * Returns the number of products activated.
 */
async function activateReadyProducts(
  supabase: SupabaseServerClient,
  suggestionType: SuggestionType,
  suggestionId: string
): Promise<number> {
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select(`
      id, tags,
      brand_suggestion:brand_suggestions!suggested_brand_id(status),
      category_suggestion:category_suggestions!suggested_category_id(status),
      size_suggestion:size_suggestions!suggested_size_id(status)
    `)
    .eq(`suggested_${suggestionType}_id`, suggestionId)
    .eq('deleted', false)

  if (productsError) throw productsError

  type SuggestionStatus = { status: string } | { status: string }[] | null
  const isPending = (s: SuggestionStatus) =>
    (Array.isArray(s) ? s : s ? [s] : []).some((x) => x.status === 'pending')

  let activated = 0
  for (const product of products ?? []) {
    const p = product as unknown as {
      id: string
      tags: string | null
      brand_suggestion: SuggestionStatus
      category_suggestion: SuggestionStatus
      size_suggestion: SuggestionStatus
    }
    if (isPending(p.brand_suggestion) || isPending(p.category_suggestion) || isPending(p.size_suggestion)) {
      continue
    }
    const tagList = (p.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean)
    if (tagList.includes('draft') || tagList.includes('has-errors')) continue

    const { error: activateError } = await supabase
      .from('products')
      .update({
        has_pending_suggestions: false,
        is_active: true,
        tags: tagList.filter((t) => t !== 'pending-suggestions').join(',') || null,
      })
      .eq('id', p.id)
    if (activateError) throw activateError
    activated++
  }
  return activated
}

/**
 * "Korrigieren": the vendor's brand is a misspelling of an existing
 * Directus `brand_list` entry (e.g. "Levis" → "Levi's"). Rewrites the brand
 * on every product that carried this suggestion, closes the suggestion as
 * rejected (the suggested name itself is not adopted), and activates the
 * products once nothing else is pending.
 */
export async function correctBrandSuggestion(
  suggestionId: string,
  targetBrand: string
): Promise<SuggestionActionResult> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: isAdminResult } = await supabase.rpc('is_admin', { user_uuid: user.id })
  if (isAdminResult !== true) {
    return { error: 'Forbidden' }
  }

  const brands = await getAllBrands()
  if (!brands.some((b) => b.Name === targetBrand)) {
    return { error: 'Unbekannte Marke' }
  }

  try {
    const { data: suggestion, error: readError } = await supabase
      .from('brand_suggestions')
      .select('brand_name, status')
      .eq('id', suggestionId)
      .single()
    if (readError) throw readError
    if (suggestion.status !== 'pending') {
      return { error: 'Vorschlag ist nicht mehr offen' }
    }

    const { error: statusError } = await supabase
      .from('brand_suggestions')
      .update({
        status: 'rejected',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', suggestionId)
    if (statusError) throw statusError

    const { data: updated, error: brandError } = await supabase
      .from('products')
      .update({ brand: targetBrand })
      .eq('suggested_brand_id', suggestionId)
      .select('id')
    if (brandError) throw brandError

    const activated = await activateReadyProducts(supabase, 'brand', suggestionId)

    await logAuditWithRequest({
      userId: user.id,
      userEmail: user.email || '',
      actionType: 'update',
      resourceType: 'suggestion',
      resourceId: suggestionId,
      oldValue: { status: 'pending', brand: suggestion.brand_name },
      newValue: { status: 'rejected', correctedTo: targetBrand, products: updated?.length ?? 0, activated },
    })

    return { success: true }
  } catch (error) {
    console.error('Suggestion correction error:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
