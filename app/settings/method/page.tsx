'use client'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import { clearTrainingNavigationCache } from '@/lib/training-navigation-cache'
import { useLocale, useT } from '@/lib/i18n/use-locale'
import { localeHeaders } from '@/lib/api/request-locale'
import { methodDayName, methodEquipmentLabelEn, methodLibraryDescription, methodLibraryName } from '@/lib/i18n/method-library'

interface MethodDay {
  key: string
  name_zh: string
  required: boolean
  day_type: string
  exercise_count: number
}

interface MethodOption {
  release_id: string
  method_key: string | null
  short_name: string
  name: string | null
  description: string | null
  is_current: boolean
  required_equipment: string
  equipment_fit: 'available' | 'needs_confirmation'
  equipment_requirement_label: string
  equipment_message: string | null
  days: MethodDay[]
}

export default function MethodSettingsPage() {
  const router = useRouter()
  const { show, ToastEl } = useToast()
  const t = useT()
  const [locale] = useLocale()
  const [methods, setMethods] = useState<MethodOption[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pending, setPending] = useState<MethodOption | null>(null)
  const [switching, setSwitching] = useState(false)
  const [switchError, setSwitchError] = useState<string | null>(null)
  const [startDay, setStartDay] = useState<string | null>(null)

  // 服务端的报错是中文；英文模式下一律用字典里的说法，中文模式和改造前一样显示服务端原文。
  const serverMessage = useCallback((payload: unknown, fallback: string) => {
    if (locale === 'en') return fallback
    const message = (payload as { error?: { message?: unknown } } | null)?.error?.message
    return typeof message === 'string' ? message : fallback
  }, [locale])

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/method/library', { cache: 'no-store' })
      if (response.status === 401) { router.push('/auth'); return }
      const payload = await response.json()
      if (!response.ok) throw new Error(serverMessage(payload, t('methodSettings.loadFailed')))
      setMethods(payload.data.methods as MethodOption[])
      setLoadError(null)
    } catch (reason) {
      setLoadError(reason instanceof Error ? reason.message : t('methodSettings.loadFailed'))
    }
  }, [router, t, serverMessage])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const current = methods?.find((method) => method.is_current) ?? null

  const nameOf = (method: MethodOption) => methodLibraryName(method.method_key, method.short_name, locale)
  const dayLabel = (day: MethodDay) =>
    `${methodDayName(day.key, day.name_zh, locale)}${day.required ? '' : t('methodSettings.optionalSuffix')}`
  const needsLabel = (method: MethodOption) =>
    locale === 'en' ? methodEquipmentLabelEn(method.required_equipment) ?? method.equipment_requirement_label : method.equipment_requirement_label
  const equipmentMessage = (method: MethodOption) =>
    method.equipment_message && locale === 'en'
      ? t('methodSettings.equipmentMessage', { label: needsLabel(method) })
      : method.equipment_message

  async function confirmSwitch() {
    if (!pending || switching) return
    setSwitching(true)
    setSwitchError(null)
    try {
      const response = await fetch('/api/method/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...localeHeaders(locale) },
        body: JSON.stringify({ method_release_id: pending.release_id, start_split_key: startDay }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(serverMessage(payload, t('methodSettings.switchFailed')))
      clearTrainingNavigationCache()
      show(t('methodSettings.switched', { name: nameOf(pending) }))
      setPending(null)
      router.replace('/training/today')
    } catch (reason) {
      setSwitchError(reason instanceof Error ? reason.message : t('methodSettings.switchFailed'))
      setSwitching(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('methodSettings.title')} back />
      {ToastEl}
      <main className="space-y-4 px-4 py-5">
        {!methods && !loadError && <p className="rounded-2xl bg-white p-5 text-sm text-gray-500">{t('methodSettings.loading')}</p>}
        {loadError && <p className="rounded-2xl bg-white p-5 text-sm text-gray-600">{loadError}</p>}

        {methods && (
          <p className="px-1 text-xs leading-5 text-gray-400">
            {t('methodSettings.currentLine', { name: current ? nameOf(current) : t('methodSettings.noneEnabled') })}
          </p>
        )}

        {methods?.map((method) => (
          <section key={method.release_id} className={`rounded-2xl p-4 ${method.equipment_fit === 'needs_confirmation' && !method.is_current ? 'bg-gray-100 text-gray-500' : 'bg-white'} ${method.is_current ? 'ring-1 ring-black' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={`text-base font-semibold ${method.equipment_fit === 'needs_confirmation' && !method.is_current ? 'text-gray-500' : 'text-gray-900'}`}>{nameOf(method)}</h2>
              {method.is_current && (
                <span className="rounded-full bg-black px-2.5 py-1 text-[11px] text-white">{t('methodSettings.currentBadge')}</span>
              )}
            </div>
            {method.description && <p className="mt-2 text-sm leading-6 text-gray-600">{methodLibraryDescription(method.method_key, method.description, locale)}</p>}
            {method.equipment_fit === 'needs_confirmation' && !method.is_current && (
              <p className="mt-1 text-xs text-gray-500">{t('methodSettings.needs', { label: needsLabel(method) })}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {method.days.map((day) => (
                <span key={day.key} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                  {dayLabel(day)} · {t('methodSettings.exerciseCount', { n: day.exercise_count })}
                </span>
              ))}
            </div>
            {!method.is_current && (
              <button
                type="button"
                onClick={() => { setSwitchError(null); setStartDay((method.days.find((day) => day.required) ?? method.days[0])?.key ?? null); setPending(method) }}
                className={`mt-4 w-full rounded-xl py-3 text-sm font-medium ${method.equipment_fit === 'needs_confirmation' ? 'border border-gray-300 bg-transparent text-gray-600' : 'bg-black text-white'}`}
              >
                {t('methodSettings.switchTo', { name: nameOf(method) })}
              </button>
            )}
          </section>
        ))}
      </main>

      {pending && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 px-4 pb-6 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="switch-title">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h2 id="switch-title" className="text-base font-semibold text-gray-900">{t('methodSettings.confirmTitle')}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {current
                ? t('methodSettings.fromTo', { from: nameOf(current), to: nameOf(pending) })
                : t('methodSettings.startNew', { to: nameOf(pending) })}
            </p>
            {pending.equipment_message && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{equipmentMessage(pending)}</p>
            )}
            <ul className="mt-3 space-y-1.5 text-sm leading-6 text-gray-700">
              <li>• {t('methodSettings.keepHistory')}</li>
              <li>• {t('methodSettings.followNew')}</li>
              <li>• {t('methodSettings.endActive')}</li>
              <li>• {t('methodSettings.switchBack')}</li>
            </ul>
            <p className="mt-4 text-sm font-medium text-gray-900">{t('methodSettings.startDay')}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('methodSettings.startDayLabel')}>
              {pending.days.map((day) => (
                <button key={day.key} type="button" onClick={() => setStartDay(day.key)} aria-pressed={startDay === day.key}
                  className={`rounded-full border px-3 py-1.5 text-sm ${startDay === day.key ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-700'}`}>
                  {dayLabel(day)}
                </button>
              ))}
            </div>
            {switchError && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{switchError}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPending(null)}
                disabled={switching}
                className="rounded-xl border border-gray-200 py-3 text-sm text-gray-700 disabled:opacity-50"
              >
                {t('methodSettings.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmSwitch}
                disabled={switching}
                className="rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-50"
              >
                {switching ? t('methodSettings.switching') : t('methodSettings.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
