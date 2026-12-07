'use client'
import { mealTypeLabel } from '@/lib/nutrition/meal-label'
import { describeLoggedExercise, type LoggedExercise } from '@/lib/workout-log-summary'
import { useEffect, useState, useCallback } from 'react'
import { CatNote } from '@/components/CatMascot'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import { invalidateDayDerivedCache } from '@/lib/utils'
import CoachCard, { type CoachCardState } from '@/components/CoachCard'
import { useLocale, useT } from '@/lib/i18n/use-locale'
interface WorkoutLog {
  id: string
  type: string
  duration_minutes: number
  notes: string | null
  exercises: LoggedExercise[] | null
}

interface FoodLog {
  id: string
  meal_type: string
  foods: { name: string; weight?: number | null; weight_g?: number | null; calories?: number | null; protein_g?: number | null }[]
}

interface AIReview {
  summary: string
  insights: string[]
  actions: string[]
  data_quality_tip: string
  tone: string
  cached: boolean
  feedback?: string | null
  input_snapshot_id?: string | null
  ai_status?: { available: boolean; reason: string | null; detail: string | null }
}

interface BodyMetric {
  id: string
  weight_kg: number | null
  body_fat_pct: number | null
  muscle_mass: number | null
  notes: string | null
}

export default function HistoryDetailPage() {
  const { date } = useParams<{ date: string }>()
  const router = useRouter()
  const t = useT()
  const [locale] = useLocale()
  const supabase = createClient()
  const { show, ToastEl } = useToast()
  const [workouts, setWorkouts] = useState<WorkoutLog[]>([])
  const [foods, setFoods] = useState<FoodLog[]>([])
  const [metric, setMetric] = useState<BodyMetric | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'workout' | 'food' | 'metric'; id: string } | null>(null)
  const [aiReview, setAiReview] = useState<AIReview | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(false)
  const [feedbackSaving, setFeedbackSaving] = useState(false)

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    const user = session?.user
    if (!user) { router.push('/auth'); return }

    const [wRes, fRes, mRes] = await Promise.all([
      supabase.from('workout_logs').select('*').eq('user_id', user.id).eq('date', date),
      supabase.from('food_logs').select('*').eq('user_id', user.id).eq('date', date),
      supabase.from('body_metrics').select('id,weight_kg,body_fat_pct,muscle_mass,notes').eq('user_id', user.id).eq('date', date).maybeSingle(),
    ])
    setWorkouts(wRes.data || [])
    setFoods(fRes.data || [])
    setMetric(mRes.data)
    setLoading(false)
  }, [date, router, supabase])

  // Trigger AI review — sessionStorage cache per date so revisiting is instant
  const triggerAIReview = useCallback(async (forceRefresh = false) => {
    const cacheKey = `ai_review_v3_${date}`

    if (!forceRefresh && typeof window !== 'undefined') {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        try { setAiReview(JSON.parse(cached)); return } catch { /* ignore */ }
      }
    }

    setAiLoading(true)
    setAiError(false)
    try {
      const res = await fetch('/api/ai/daily-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      })
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      setAiReview(data)
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(cacheKey, JSON.stringify(data))
      }
    } catch {
      setAiError(true)
    } finally {
      setAiLoading(false)
    }
  }, [date])

  useEffect(() => { void Promise.resolve().then(load) }, [load])
  useEffect(() => {
    if (!loading) void Promise.resolve().then(() => triggerAIReview())
  }, [loading, triggerAIReview])

  async function handleDelete() {
    if (!confirmDelete) return
    const { type, id } = confirmDelete
    setConfirmDelete(null)

    let error = null
    if (type === 'workout') {
      ;({ error } = await supabase.from('workout_logs').delete().eq('id', id))
    } else if (type === 'food') {
      const response = await fetch(`/api/nutrition/food-log/${id}`, { method: 'DELETE' })
      if (!response.ok) {
        const payload = await response.json().catch(() => null)
        error = { message: payload?.error?.message || t('history.deleteFailed') }
      }
    } else if (type === 'metric') {
      ;({ error } = await supabase.from('body_metrics').delete().eq('id', id))
    }

    if (error) {
      show(t('history.deleteFailed'), 'error')
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) await invalidateDayDerivedCache(supabase, user.id, date)
      // Clear sessionStorage so next visit regenerates
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(`ai_review_${date}`)
        sessionStorage.removeItem(`ai_review_v3_${date}`)
      }
      show(t('history.done'))
      load()
      setAiReview(null)
      triggerAIReview(true) // force refresh
    }
  }

  async function handleFeedback(feedback: 'liked' | 'disliked') {
    if (feedbackSaving || !aiReview) return
    const next = aiReview.feedback === feedback ? null : feedback
    setAiReview(r => r ? { ...r, feedback: next } : r)
    setFeedbackSaving(true)
    const response = await fetch('/api/ai/daily-review', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, feedback: next }),
    })
    if (!response.ok) {
      setAiReview(r => r ? { ...r, feedback: aiReview.feedback ?? null } : r)
      show(t('history.feedbackUnavailable'), 'error')
    }
    setFeedbackSaving(false)
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-400 text-sm">{t('history.loading')}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {ToastEl}

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xs">
            <p className="text-sm font-semibold mb-2">{t('history.confirmDelete')}</p>
            <p className="text-xs text-gray-400 mb-5">{t('history.cannotUndo')}</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)}
                className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-600">
                {t('history.cancel')}
              </button>
              <button onClick={handleDelete}
                className="flex-1 bg-red-500 text-white rounded-xl py-2.5 text-sm font-medium">
                {t('history.delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      <PageHeader title={t('history.title')} back />

      <div className="px-4 py-4 space-y-4">
        <p className="text-xs text-gray-400">{date}</p>

        {/* Workout */}
        <div className="bg-white rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3">{t('history.workouts')}</h2>
          {workouts.length === 0
            ? <CatNote mood="dumbbell" size={72} title={t('history.noWorkouts')} />
            : workouts.map(w => (
              <div key={w.id} className="mb-4 last:mb-0 pb-4 last:pb-0 border-b last:border-0 border-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{w.type}</span>
                      <span className="text-xs text-gray-400">{t('history.minutes', { n: w.duration_minutes })}</span>
                    </div>
                    {w.notes && <p className="text-xs text-gray-400 mt-0.5">{w.notes}</p>}
                    {w.exercises && w.exercises.length > 0 && (
                      <div className="mt-1.5 space-y-0.5">
                        {w.exercises.map((ex, i) => (
                          <p key={i} className="text-xs text-gray-600">
                            {describeLoggedExercise(ex, locale)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-2 flex-shrink-0">
                    <button onClick={() => router.push(`/workout/${w.id}/edit`)}
                      className="text-xs text-black border border-gray-200 px-2.5 py-1 rounded-lg">
                      {t('history.edit')}
                    </button>
                    <button onClick={() => setConfirmDelete({ type: 'workout', id: w.id })}
                      className="text-xs text-red-400 border border-red-100 px-2.5 py-1 rounded-lg">
                      {t('history.delete')}
                    </button>
                  </div>
                </div>
              </div>
            ))
          }
        </div>

        {/* Food */}
        <div className="bg-white rounded-2xl p-4">
          <h2 className="text-sm font-semibold mb-3">{t('history.meals')}</h2>
          {foods.length === 0
            ? <CatNote mood="eating" size={72} title={t('history.noMeals')} />
            : foods.map(f => (
              <div key={f.id} className="mb-4 last:mb-0 pb-4 last:pb-0 border-b last:border-0 border-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-1">{mealTypeLabel(f.meal_type, locale)}</p>
                    <div className="space-y-0.5">
                      {f.foods.map((item, i) => (
                        <p key={i} className="text-xs text-gray-600">
                          {item.name}
                          {(item.weight_g ?? item.weight) != null ? ` ${item.weight_g ?? item.weight}g` : ''}
                          {item.calories ? ` · ${item.calories} kcal` : ''}
                          {item.calories == null ? ` · ${t('history.nutritionPending')}` : ''}
                          {item.protein_g ? ` · ${t('history.protein', { g: item.protein_g })}` : ''}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-2 flex-shrink-0">
                    <button onClick={() => router.push(`/food/${f.id}/edit`)}
                      className="text-xs text-black border border-gray-200 px-2.5 py-1 rounded-lg">
                      {t('history.edit')}
                    </button>
                    <button onClick={() => setConfirmDelete({ type: 'food', id: f.id })}
                      className="text-xs text-red-400 border border-red-100 px-2.5 py-1 rounded-lg">
                      {t('history.delete')}
                    </button>
                  </div>
                </div>
              </div>
            ))
          }
        </div>

        {/* Body metrics */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold">{t('history.body')}</h2>
            {metric && (
              <button onClick={() => setConfirmDelete({ type: 'metric', id: metric.id })}
                className="text-xs text-red-400 border border-red-100 px-2.5 py-1 rounded-lg">
                {t('history.delete')}
              </button>
            )}
          </div>
          {!metric
            ? <CatNote mood="scale" size={72} title={t('history.noBody')} />
            : (
              <div className="space-y-1 text-sm">
                {metric.weight_kg && <p>{t('history.weight')}<span className="font-medium">{metric.weight_kg} kg</span></p>}
                {metric.body_fat_pct && <p>{t('history.bodyFat')}<span className="font-medium">{metric.body_fat_pct}%</span></p>}
                {metric.muscle_mass && <p>{t('history.muscle')}<span className="font-medium">{metric.muscle_mass} kg</span></p>}
                {metric.notes && <p className="text-gray-400 text-xs mt-1">{metric.notes}</p>}
              </div>
            )
          }
        </div>

        {/* AI Daily Review */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t('history.review')}</h2>
            {aiReview?.input_snapshot_id && !aiLoading && (
              <div className="flex gap-1.5">
                <button onClick={() => handleFeedback('liked')}
                  className={`text-base px-1.5 py-0.5 rounded-lg transition-colors ${aiReview.feedback === 'liked' ? 'bg-green-50' : 'opacity-40'}`}>
                  👍
                </button>
                <button onClick={() => handleFeedback('disliked')}
                  className={`text-base px-1.5 py-0.5 rounded-lg transition-colors ${aiReview.feedback === 'disliked' ? 'bg-red-50' : 'opacity-40'}`}>
                  👎
                </button>
              </div>
            )}
          </div>

          {aiLoading && (
            <div className="py-4 text-center">
              <p className="text-xs text-gray-400">{t('history.reviewLoading')}</p>
            </div>
          )}

          {aiError && !aiLoading && (
            <div className="py-2">
              <p className="text-xs text-gray-400 mb-2">{t('history.reviewFailed')}</p>
              <button onClick={() => triggerAIReview()}
                className="text-xs text-black border border-gray-200 px-3 py-1.5 rounded-lg">
                {t('history.retry')}
              </button>
            </div>
          )}

          {aiReview && !aiLoading && (
            <div className="space-y-3">
              <CoachCard
                state={(() => {
                  if (workouts.length === 0 && foods.length === 0 && !metric) return 'insufficient'
                  return aiReview.ai_status?.available ? 'ai' : 'basic'
                })() as CoachCardState}
                headline={aiReview.summary}
                bullets={aiReview.insights}
                actions={aiReview.actions}
                dataQualityTip={aiReview.data_quality_tip || null}
                onRetry={() => triggerAIReview(true)}
                insufficientText={t('history.reviewInsufficient')}
              />
              {aiReview.cached && (
                <p className="text-xs text-gray-300 text-right">{t('history.cached')}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
