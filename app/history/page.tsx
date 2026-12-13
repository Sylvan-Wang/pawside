'use client'
import { mealTypeLabel } from '@/lib/nutrition/meal-label'
import { useEffect, useState, useCallback } from 'react'
import { CatNote } from '@/components/CatMascot'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/BottomNav'
import PageHeader from '@/components/PageHeader'
import { useLocale, useT } from '@/lib/i18n/use-locale'

interface DayEntry {
  date: string
  workouts: { type: string; duration_minutes: number }[]
  foods: { meal_type: string }[]
  hasMetrics: boolean
}

const PAGE_SIZE = 7

export default function HistoryPage() {
  const router = useRouter()
  const t = useT()
  const [locale] = useLocale()
  const supabase = createClient()
  const [entries, setEntries] = useState<DayEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user
    if (!user) { router.push('/auth'); return }

    const [workoutRes, foodRes, metricsRes] = await Promise.all([
      supabase.from('workout_logs').select('date,type,duration_minutes').eq('user_id', user.id).order('date', { ascending: false }),
      supabase.from('food_logs').select('date,meal_type').eq('user_id', user.id).order('date', { ascending: false }),
      supabase.from('body_metrics').select('date').eq('user_id', user.id),
    ])

    const dateMap = new Map<string, DayEntry>()
    const ensure = (d: string) => {
      if (!dateMap.has(d)) dateMap.set(d, { date: d, workouts: [], foods: [], hasMetrics: false })
      return dateMap.get(d)!
    }

    ;(workoutRes.data || []).forEach(w => ensure(w.date).workouts.push(w))
    ;(foodRes.data || []).forEach(f => ensure(f.date).foods.push(f))
    ;(metricsRes.data || []).forEach(m => ensure(m.date).hasMetrics = true)

    const sorted = Array.from(dateMap.values()).sort((a, b) => b.date.localeCompare(a.date))
    setEntries(sorted)
    setLoading(false)
  }, [router, supabase])

  useEffect(() => { void Promise.resolve().then(load) }, [load])

  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE))
  const pageEntries = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <PageHeader title={t('historyList.title')} />

      <div className="px-4 py-4 space-y-3">
        {loading && <p className="text-center text-sm text-gray-400 py-8">{t('historyList.loading')}</p>}
        {!loading && entries.length === 0 && (
          <CatNote mood="sleep" size={96} title={t('historyList.emptyTitle')} hint={t('historyList.emptyHint')} />
        )}
        {pageEntries.map(entry => (
          <div key={entry.date} className="bg-white rounded-2xl p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0 mr-3">
                <p className="text-sm font-semibold text-gray-900">{entry.date}</p>
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-gray-500">
                    {t('historyList.workouts')}{entry.workouts.length > 0
                      ? <span className="text-black">{entry.workouts.map(w => w.type).join(t('historyList.separator'))} · {t('historyList.minutes', { n: entry.workouts.reduce((s, w) => s + w.duration_minutes, 0) })}</span>
                      : <span className="text-gray-300">{t('historyList.notRecorded')}</span>}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t('historyList.meals')}{entry.foods.length > 0
                      ? <span className="text-black">{entry.foods.map(f => mealTypeLabel(f.meal_type, locale)).join(t('historyList.separator'))}</span>
                      : <span className="text-gray-300">{t('historyList.notRecorded')}</span>}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t('historyList.body')}{entry.hasMetrics
                      ? <span className="text-black">{t('historyList.recorded')}</span>
                      : <span className="text-gray-300">{t('historyList.notRecorded')}</span>}
                  </p>
                </div>
              </div>
              <button
                onClick={() => router.push(`/history/${entry.date}`)}
                className="flex-shrink-0 text-xs text-black border border-gray-200 px-3 py-1.5 rounded-lg mt-1"
              >
                {t('historyList.viewDetail')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {!loading && entries.length > PAGE_SIZE && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white border-t border-gray-100 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-sm text-gray-600 disabled:text-gray-300 px-3 py-1.5 border border-gray-200 rounded-lg disabled:border-gray-100"
          >
            {t('historyList.prev')}
          </button>
          <p className="text-xs text-gray-400">{t('historyList.pageOf', { page, total: totalPages })}</p>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-sm text-gray-600 disabled:text-gray-300 px-3 py-1.5 border border-gray-200 rounded-lg disabled:border-gray-100"
          >
            {t('historyList.next')}
          </button>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
