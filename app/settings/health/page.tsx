'use client'
import { useCallback, useEffect, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import type { Locale } from '@/lib/i18n'
import { useLocale, useT } from '@/lib/i18n/use-locale'

interface SystemAlert {
  id: string
  kind: string
  severity: 'info' | 'warning' | 'critical'
  status: 'open' | 'resolved'
  summary: string
  repair_prompt: string | null
  occurrences: number
  first_seen: string
  last_seen: string
  resolved_at: string | null
}

const SEVERITY_CLASS: Record<SystemAlert['severity'], string> = {
  info: 'bg-gray-100 text-gray-700',
  warning: 'bg-amber-100 text-amber-800',
  critical: 'bg-red-100 text-red-700',
}

function formatTime(value: string, locale: Locale) {
  return new Date(value).toLocaleString(locale === 'en' ? 'en-US' : 'zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** Owner-only: unresolved system alerts with a ready-to-send repair note. */
export default function HealthPage() {
  const { show, ToastEl } = useToast()
  const [locale] = useLocale()
  const t = useT()
  const [alerts, setAlerts] = useState<SystemAlert[] | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/owner/alerts', { cache: 'no-store' })
      if (response.status === 404) { setNotFound(true); return }
      const payload = await response.json()
      if (!response.ok) throw new Error(payload?.error?.message ?? t('settingsHealth.readFailed'))
      setAlerts(payload.data.alerts as SystemAlert[])
      setError(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('settingsHealth.readFailed'))
    }
  }, [t])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  async function copyPrompt(alert: SystemAlert) {
    if (!alert.repair_prompt) return
    try {
      await navigator.clipboard.writeText(alert.repair_prompt)
      show(t('settingsHealth.copied'))
    } catch {
      show(t('settingsHealth.copyFailed'), 'error')
    }
  }

  async function resolve(alert: SystemAlert) {
    setBusyId(alert.id)
    try {
      const response = await fetch(`/api/owner/alerts/${alert.id}/resolve`, { method: 'POST' })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload?.error?.message ?? t('settingsHealth.updateFailed'))
      await load()
    } catch (reason) {
      show(reason instanceof Error ? reason.message : t('settingsHealth.updateFailed'), 'error')
    } finally {
      setBusyId('')
    }
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title={t('settingsHealth.notFound')} back />
      </div>
    )
  }

  const open = (alerts ?? []).filter((alert) => alert.status === 'open')
  const resolved = (alerts ?? []).filter((alert) => alert.status === 'resolved')

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('settingsHealth.title')} back />
      {ToastEl}
      <main className="space-y-4 px-4 py-5">
        {!alerts && !error && <p className="rounded-2xl bg-white p-5 text-sm text-gray-500">{t('settingsHealth.loading')}</p>}
        {error && <p className="rounded-2xl bg-white p-5 text-sm text-gray-600">{error}</p>}
        {alerts && open.length === 0 && (
          <p className="rounded-2xl bg-white p-5 text-sm text-gray-600">{t('settingsHealth.empty')}</p>
        )}

        {open.map((alert) => (
          <section key={alert.id} className="rounded-2xl bg-white p-4">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-[11px] ${SEVERITY_CLASS[alert.severity]}`}>{t(`settingsHealth.severity.${alert.severity}`)}</span>
              <span className="text-xs text-gray-400">{t('settingsHealth.occurrences', { count: alert.occurrences, time: formatTime(alert.last_seen, locale) })}</span>
            </div>
            <p className="mt-2 text-sm font-medium text-gray-900">{alert.summary}</p>
            {alert.repair_prompt && (
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-3 text-xs leading-5 text-gray-600">{alert.repair_prompt}</p>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => copyPrompt(alert)} disabled={!alert.repair_prompt}
                className="rounded-xl border border-gray-200 py-2.5 text-sm text-gray-700 disabled:opacity-40">
                {t('settingsHealth.copyPrompt')}
              </button>
              <button type="button" onClick={() => resolve(alert)} disabled={busyId === alert.id}
                className="rounded-xl bg-black py-2.5 text-sm font-medium text-white disabled:opacity-50">
                {t('settingsHealth.markResolved')}
              </button>
            </div>
          </section>
        ))}

        {resolved.length > 0 && (
          <section className="rounded-2xl bg-white p-4">
            <h2 className="text-sm font-semibold text-gray-900">{t('settingsHealth.resolvedTitle')}</h2>
            <ul className="mt-2 space-y-2">
              {resolved.slice(0, 20).map((alert) => (
                <li key={alert.id} className="text-xs leading-5 text-gray-500">
                  {alert.summary}{t('settingsHealth.resolvedAt', { time: alert.resolved_at ? formatTime(alert.resolved_at, locale) : '' })}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}
