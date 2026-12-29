import { apiError } from '@/lib/api/response'
import { requestLocale } from '@/lib/api/request-locale'
import { translate, type MessageKey } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const SPLIT_KEY_PATTERN = /^[a-z][a-z0-9_]{1,31}$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface SwitchResult {
  status: 'switched' | 'unchanged'
  enrollment_id: string
  method_release_id: string
  method_name?: string
  next_split_key?: string
}

/**
 * Switch the signed-in user's training method. All work happens in the
 * switch_method_release_v1 RPC (one transaction, never deletes training history).
 */
export async function POST(request: Request) {
  const locale = requestLocale(request)
  const t = (key: MessageKey) => translate(locale, key)
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return apiError('UNAUTHORIZED', t('apiErrors.unauthorized'), 401)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError('INVALID_JSON', t('apiErrors.invalidRequestFormat'), 400)
  }
  const releaseId = (body as { method_release_id?: unknown } | null)?.method_release_id
  if (typeof releaseId !== 'string' || !UUID_PATTERN.test(releaseId)) {
    return apiError('VALIDATION_ERROR', t('apiErrors.methodSwitch.invalidMethod'), 400)
  }
  const startSplitKey = (body as { start_split_key?: unknown } | null)?.start_split_key
  if (startSplitKey != null && (typeof startSplitKey !== 'string' || !SPLIT_KEY_PATTERN.test(startSplitKey))) {
    return apiError('VALIDATION_ERROR', t('apiErrors.methodSwitch.invalidStartDay'), 400)
  }

  const { data, error } = await supabase.rpc('switch_method_release_v1', {
    p_release_id: releaseId,
    p_start_split_key: startSplitKey ?? null,
  })
  if (error) {
    if (error.code === '55000') {
      return apiError('CONFLICT', t('apiErrors.methodSwitch.sessionInProgress'), 409)
    }
    if (error.code === 'P0002') {
      return apiError('NOT_FOUND', t('apiErrors.methodSwitch.methodUnavailable'), 404)
    }
    if (error.code === '22023' && /onboarding/i.test(error.message)) {
      return apiError('VALIDATION_ERROR', t('apiErrors.methodSwitch.onboardingFirst'), 400)
    }
    if (error.code === '22023') {
      return apiError('VALIDATION_ERROR', t('apiErrors.methodSwitch.startDayNotInMethod'), 400)
    }
    return apiError('DATABASE_ERROR', t('apiErrors.methodSwitch.failed'), 500)
  }
  if (!data) return apiError('DATABASE_ERROR', t('apiErrors.methodSwitch.failed'), 500)

  const result = data as SwitchResult
  return NextResponse.json({
    data: result,
    message: result.status === 'unchanged' ? t('apiErrors.methodSwitch.unchanged') : t('apiErrors.methodSwitch.switched'),
  })
}
