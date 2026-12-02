'use client'

import Link from 'next/link'
import PageHeader from '@/components/PageHeader'
import ExerciseMotion from '@/components/workout/ExerciseMotion'
import { METHOD_SPLITS } from '@/lib/method-catalog'
import { exerciseDisplayName } from '@/lib/i18n/exercise-names'
import { catalogExerciseName, methodRoleLabel, splitLabel } from '@/lib/i18n/method-labels'
import { useLocale } from '@/lib/i18n/use-locale'
import { translate, type MessageKey } from '@/lib/i18n'

export interface OverviewExercise {
  order_index: number
  method_role: string
  method_notes: string | null
  exercise: { canonical_name_zh: string } | { canonical_name_zh: string }[] | null
}

export interface OverviewSplit {
  key: string
  name_zh: string
  order_index: number
  is_required: boolean
  description: string | null
  exercises: OverviewExercise[] | null
}

function useMethodText() {
  const [locale] = useLocale()
  const t = (key: MessageKey, params?: Record<string, string | number>) => translate(locale, key, params)
  return { locale, t }
}

// 英文模式下，方法内容（处方、说明、动作提示）仍是中文，页面上说一声。
function ContentLanguageNote() {
  const { locale, t } = useMethodText()
  if (locale !== 'en') return null
  return <p className="px-1 text-xs leading-5 text-gray-400">{t('methodPage.contentInChinese')}</p>
}

export function ReleaseOverview({ name, description, splits }: { name: string; description: string | null; splits: OverviewSplit[] }) {
  const { locale, t } = useMethodText()
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('methodPage.title')} back />
      <main className="space-y-5 px-4 py-5">
        <header className="rounded-2xl bg-black p-5 text-white">
          <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
          {description && <p className="mt-2 text-sm leading-6 text-white/70">{description}</p>}
          <p className="mt-3 text-xs leading-5 text-white/60">{t('methodPage.browseNote')}</p>
        </header>
        <Link href="/settings/method" className="block rounded-2xl bg-white p-4 text-sm text-gray-700">
          {t('methodPage.switchMethod')} <span className="text-gray-400">›</span>
        </Link>
        <ContentLanguageNote />
        {splits.map((split) => (
          <section key={split.key} className="space-y-3">
            <div className="flex items-end justify-between px-1">
              <div>
                <p className="text-xs text-gray-400">{split.is_required ? `Day ${split.order_index}` : t('methodPage.optional')}</p>
                <h2 className="mt-0.5 text-lg font-semibold text-gray-900">{split.name_zh}</h2>
              </div>
              <span className="text-xs text-gray-400">{t('methodPage.exerciseCount', { count: split.exercises?.length ?? 0 })}</span>
            </div>
            {[...(split.exercises ?? [])]
              .sort((a, b) => a.order_index - b.order_index)
              .map((item) => {
                const exercise = Array.isArray(item.exercise) ? item.exercise[0] : item.exercise
                return (
                  <div key={item.order_index} className="rounded-2xl bg-white p-4">
                    <p className="text-xs text-gray-400">{t('methodPage.exerciseOrder', { order: item.order_index })} · {methodRoleLabel(item.method_role, locale)}</p>
                    <h3 className="mt-1 font-semibold text-gray-900">
                      {exercise ? exerciseDisplayName(exercise.canonical_name_zh, locale) : t('methodPage.exerciseFallback')}
                    </h3>
                    {item.method_notes && <p className="mt-2 text-sm text-gray-600">{item.method_notes}</p>}
                  </div>
                )
              })}
          </section>
        ))}
      </main>
    </div>
  )
}

export function ThreeSplitOverview() {
  const { locale, t } = useMethodText()
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <PageHeader title={t('methodPage.title')} back />
      <main className="space-y-5 px-4 py-5">
        <header className="rounded-2xl bg-black p-5 text-white">
          <h1 className="text-2xl font-semibold tracking-tight">{t('methodPage.threeSplitName')}</h1>
          <p className="mt-2 text-sm leading-6 text-white/70">{t('methodPage.threeSplitIntro')}</p>
        </header>

        <Link href="/settings/method" className="block rounded-2xl bg-white p-4 text-sm text-gray-700">
          {t('methodPage.switchMethod')} <span className="text-gray-400">›</span>
        </Link>
        <ContentLanguageNote />

        {METHOD_SPLITS.map((split) => (
          <section key={split.key} className="space-y-3">
            <div className="flex items-end justify-between px-1">
              <div>
                <p className="text-xs text-gray-400">{split.day}</p>
                <h2 className="mt-0.5 text-lg font-semibold text-gray-900">{splitLabel(split.name, locale)} · {splitLabel(split.focus, locale)}</h2>
              </div>
              <span className="text-xs text-gray-400">{t('methodPage.exerciseCount', { count: split.exercises.length })}</span>
            </div>

            {split.exercises.map((exercise) => {
              const name = catalogExerciseName(exercise.name, locale)
              return (
                <Link
                  key={exercise.key}
                  href={'/training/method/' + exercise.key}
                  className="block rounded-2xl bg-white p-4 transition active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">{t('methodPage.exerciseOrder', { order: exercise.order })} · {methodRoleLabel(exercise.role, locale)}</p>
                      <h3 className="mt-1 font-semibold text-gray-900">{name}</h3>
                      <p className="mt-1 text-sm leading-5 text-gray-500">{exercise.purpose}</p>
                    </div>
                    <span className="shrink-0 text-lg text-gray-300">›</span>
                  </div>

                  {exercise.media ? (
                    <ExerciseMotion name={name} media={exercise.media} compact animate={false} loading="lazy" />
                  ) : (
                    <div className="mt-3 flex aspect-[2/1] items-center justify-center rounded-xl bg-gray-50 px-6 text-center text-xs leading-5 text-gray-400">
                      {t('methodPage.noMedia')}<br />{t('methodPage.noMediaNoSubstitute')}
                    </div>
                  )}

                  {/* Patch B · B2: no method-provenance badge here; it was an engineering marker, not useful to a user. */}
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <p className="text-[11px] text-gray-400">{t('methodPage.prescription')}</p>
                    <p className="mt-0.5 text-sm font-medium text-gray-900">{exercise.prescription}</p>
                  </div>
                </Link>
              )
            })}
          </section>
        ))}
      </main>
    </div>
  )
}
