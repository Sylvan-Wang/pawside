'use client'

import PageHeader from '@/components/PageHeader'
import ExerciseMotion from '@/components/workout/ExerciseMotion'
import { getMethodExercise } from '@/lib/method-catalog'
import { catalogExerciseName, methodRoleLabel } from '@/lib/i18n/method-labels'
import { useLocale } from '@/lib/i18n/use-locale'
import { translate, type MessageKey } from '@/lib/i18n'

// 动作方法页的界面文字走字典；处方、强度、递进、动作提示、理由是方法内容，原样显示。
export default function ExerciseMethodClient({ exerciseKey }: { exerciseKey: string }) {
  const [locale] = useLocale()
  const t = (key: MessageKey, params?: Record<string, string | number>) => translate(locale, key, params)
  const exercise = getMethodExercise(exerciseKey)
  if (!exercise) return null
  const name = catalogExerciseName(exercise.name, locale)
  const contentNote = locale === 'en' ? t('methodPage.contentInChinese') : null

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('methodPage.exerciseTitle')} back />
      <main className="space-y-4 px-4 py-5">
        <header className="rounded-2xl bg-black p-5 text-white">
          <p className="text-xs text-white/60">{methodRoleLabel(exercise.role, locale)} · {t('methodPage.exerciseOrder', { order: exercise.order })}</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{name}</h1>
          <p className="mt-2 text-sm leading-6 text-white/70">{exercise.purpose}</p>
        </header>

        {contentNote && <p className="px-1 text-xs leading-5 text-gray-400">{contentNote}</p>}

        <section className="rounded-2xl bg-white p-4">
          {/* Patch B · B2: no keyframe count here; not useful to a user. */}
          <h2 className="text-sm font-semibold text-gray-900">{t('methodPage.demo')}</h2>
          {exercise.media ? (
            <ExerciseMotion name={name} media={exercise.media} mode="steps" />
          ) : (
            <div className="mt-3 flex aspect-[2/1] items-center justify-center rounded-xl bg-gray-50 px-8 text-center text-sm leading-6 text-gray-500">
              {t('methodPage.noMediaLong')}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white p-4">
          {/* Patch B · B2: no method-provenance badge here; it was an engineering marker, not useful to a user. */}
          <p className="text-xs text-gray-400">{t('methodPage.prescription')}</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">{exercise.prescription}</p>
          <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 text-sm">
            <div>
              <dt className="text-xs text-gray-400">{t('methodPage.intensity')}</dt>
              <dd className="mt-1 text-gray-700">{exercise.intensity}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">{t('methodPage.progression')}</dt>
              <dd className="mt-1 text-gray-700">{exercise.progression}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold text-gray-900">{t('methodPage.cues')}</h2>
          <ol className="mt-3 space-y-3">
            {exercise.cues.slice(0, 3).map((cue, index) => (
              <li key={cue} className="flex gap-3 text-sm leading-6 text-gray-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black text-xs text-white">
                  {index + 1}
                </span>
                <span>{cue}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium text-gray-400">{t('methodPage.why')}</p>
          <p className="mt-2 text-sm leading-6 text-gray-700">{exercise.why}</p>
        </section>

        <p className="px-1 text-xs leading-5 text-gray-400">{t('methodPage.previewNote')}</p>
      </main>
    </div>
  )
}
