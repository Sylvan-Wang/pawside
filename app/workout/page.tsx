'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/components/Toast'
import { today, invalidateDayDerivedCache } from '@/lib/utils'
import CardioEntries from '@/components/CardioEntries'
import { draftsToStored, emptyCardioDraft, type CardioDraft } from '@/lib/cardio'
import { FREE_WORKOUT_TYPES, CARDIO_TYPE_VALUE } from '@/lib/workout/free-workout-types'
import { useT } from '@/lib/i18n/use-locale'
import { freeTypeValueFromParam, isAwayFromGymEnabled } from '@/lib/workout/away-from-gym'

interface Exercise {
  name: string
  sets: string
  reps: string
  weight: string
}

export default function WorkoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { show, ToastEl } = useToast()
  const t = useT()

  const [date, setDate] = useState(today())
  const [type, setType] = useState('')
  const [duration, setDuration] = useState('')
  const [notes, setNotes] = useState('')
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(false)
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg')
  const [cardio, setCardio] = useState<CardioDraft[]>([emptyCardioDraft()])
  const isCardio = type === CARDIO_TYPE_VALUE
  // 从「今天不在健身房」过来：预选当天部位。开关关着不读参数，页面和原来一样。
  const [fromAway, setFromAway] = useState(false)

  useEffect(() => {
    if (!isAwayFromGymEnabled()) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('from') !== 'away') return
    // URL 参数在水合之后读一次（不用 useSearchParams，免得整页要包 Suspense）。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFromAway(true)
    const preset = freeTypeValueFromParam(params.get('type'))
    if (preset) setType(current => current || preset)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const user = session?.user
      if (!user) return
      supabase.from('user_profiles').select('weight_unit').eq('id', user.id).single()
        .then(({ data }) => { if (data?.weight_unit) setWeightUnit(data.weight_unit as 'kg' | 'lb') })
    })
  }, [supabase])

  function addExercise() {
    setExercises(ex => [...ex, { name: '', sets: '', reps: '', weight: '' }])
  }

  function updateExercise(i: number, key: keyof Exercise, val: string) {
    setExercises(ex => ex.map((e, idx) => idx === i ? { ...e, [key]: val } : e))
  }

  function removeExercise(i: number) {
    setExercises(ex => ex.filter((_, idx) => idx !== i))
  }

  async function handleSave() {
    if (!type) return show(t('workoutLog.pickType'), 'error')
    const cardioResult = isCardio ? draftsToStored(cardio) : null
    if (cardioResult && 'error' in cardioResult) return show(cardioResult.error, 'error')
    if (!isCardio && (!duration || Number(duration) <= 0)) return show(t('workoutLog.durationPositive'), 'error')
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error(t('workoutLog.notSignedIn'))
      const exData = exercises.filter(e => e.name).map(e => ({
        name: e.name,
        sets: e.sets ? Number(e.sets) : undefined,
        reps: e.reps || undefined,
        weight: e.weight ? Number(e.weight) : undefined,
      }))
      const { error } = await supabase.from('workout_logs').insert({
        user_id: user.id,
        date,
        type,
        duration_minutes: cardioResult && !('error' in cardioResult) ? cardioResult.durationMinutes : Number(duration),
        notes: notes || null,
        exercises: cardioResult && !('error' in cardioResult)
          ? cardioResult.exercises
          : exData.length > 0 ? exData : null,
      })
      if (error) throw error
      await invalidateDayDerivedCache(supabase, user.id, date)
      show(t('workoutLog.saved'))
      setTimeout(() => router.push('/home'), 1200)
    } catch (err: unknown) {
      show(err instanceof Error ? err.message : t('workoutLog.saveFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {ToastEl}
      <PageHeader title={t('workoutLog.titleNew')} back />

      <div className="px-4 py-4 space-y-4">
        {fromAway && (
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{t('workoutLog.awayNote')}</p>
        )}

        {/* Date */}
        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm text-gray-600 mb-1">{t('workoutLog.date')}</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-gray-400" />
        </div>

        {/* Type */}
        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">{t('workoutLog.type')}</label>
          <div className="flex flex-wrap gap-2">
            {FREE_WORKOUT_TYPES.map(option => (
              <button key={option.value} onClick={() => setType(option.value)}
                className={`px-4 py-1.5 rounded-full text-sm border transition-colors
                  ${type === option.value ? 'bg-black text-white border-black' : 'border-gray-200 text-gray-600'}`}>
                {t(`workoutLog.types.${option.key}`)}
              </button>
            ))}
          </div>
        </div>

        {isCardio ? (
          <CardioEntries entries={cardio} onChange={setCardio} />
        ) : (
        <>
        {/* Duration */}
        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm text-gray-600 mb-1">{t('workoutLog.duration')}</label>
          <input type="number" value={duration} onChange={e => setDuration(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-gray-400"
            placeholder="60" min="1" />
        </div>

        {/* Exercises */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex justify-between items-center mb-3">
            <label className="text-sm font-medium text-gray-700">{t('workoutLog.exercises')}</label>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg overflow-hidden border border-gray-200">
                {(['kg', 'lb'] as const).map(u => (
                  <button key={u} type="button" onClick={() => setWeightUnit(u)}
                    className={`px-2.5 py-1 text-xs transition-colors ${weightUnit === u ? 'bg-black text-white' : 'text-gray-500'}`}>
                    {u}
                  </button>
                ))}
              </div>
              <button onClick={addExercise} className="text-sm text-black font-medium">{t('workoutLog.addExercise')}</button>
            </div>
          </div>
          {exercises.length === 0 && (
            <p className="text-sm text-gray-400">{t('workoutLog.noExercisesNew')}</p>
          )}
          <div className="space-y-4">
            {exercises.map((ex, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">{t('workoutLog.exerciseN', { n: i + 1 })}</span>
                  <button onClick={() => removeExercise(i)} className="text-xs text-red-400">{t('workoutLog.remove')}</button>
                </div>
                <input placeholder={t('workoutLog.exerciseName')} value={ex.name} onChange={e => updateExercise(i, 'name', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none" />
                <div className="grid grid-cols-3 gap-2">
                  <input placeholder={t('workoutLog.sets')} type="number" value={ex.sets} onChange={e => updateExercise(i, 'sets', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('workoutLog.reps')} value={ex.reps} onChange={e => updateExercise(i, 'reps', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                  <input placeholder={t('workoutLog.weightWithUnit', { unit: weightUnit })} type="number" value={ex.weight} onChange={e => updateExercise(i, 'weight', e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-2 text-sm outline-none" />
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
        )}

        {/* Notes */}
        <div className="bg-white rounded-2xl p-4">
          <label className="block text-sm text-gray-600 mb-1">{t('workoutLog.notes')}</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-gray-400 resize-none"
            placeholder={t('workoutLog.notesPlaceholder')} />
        </div>

        <button onClick={handleSave} disabled={loading}
          className="w-full bg-black text-white rounded-xl py-3.5 text-sm font-medium disabled:opacity-50">
          {loading ? t('workoutLog.loading') : t('workoutLog.save')}
        </button>
      </div>
    </div>
  )
}
