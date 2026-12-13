'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import RoadScene, { type SceneMilestone } from '@/components/road/RoadScene'
import { useT } from '@/lib/i18n/use-locale'
import type { MessageKey } from '@/lib/i18n'
import { fractionForPosition, pointAt, ROAD_W, type Season } from '@/lib/road/geometry'
import type { RoadState } from '@/lib/road/milestones'
import { isRoadEnabled } from '@/lib/road/flag'
import {
  decideRecap,
  isRoadRecapEnabled,
  nextMemory,
  parseMemory,
  RECAP_STORAGE_KEY,
  shouldCheck,
  type RecapKind,
  type RecapWindow,
} from '@/lib/road/recap'
import { dateKeyInTimeZone } from '@/lib/utils'

type RoadResponse = RoadState & {
  today: string
  season: Season
  recap?: { startDate: string | null; firstDays: RecapWindow | null; lastDays: RecapWindow }
}

const CAT_SRC = '/coach-cat/playful.png'
/** 1 秒内拿不到数据就不弹，不拖慢打开首页。 */
const TIMEOUT_MS = 1000

function readMemory() {
  try { return parseMemory(window.localStorage.getItem(RECAP_STORAGE_KEY)) } catch { return parseMemory(null) }
}

function writeMemory(value: ReturnType<typeof parseMemory>) {
  try { window.localStorage.setItem(RECAP_STORAGE_KEY, JSON.stringify(value)) } catch { /* 存不下就下次再算 */ }
}

/**
 * 首页的开屏三天回顾。两个开关（NEXT_PUBLIC_ROAD_MILESTONES、NEXT_PUBLIC_ROAD_RECAP）都开才会工作；
 * 关着时什么都不渲染、也不请求。弹不弹见 lib/road/recap.ts。
 */
/** ready：首页资料读完、已建档后才开始判断（和新手导览同一个条件）。 */
export default function RecapSplash({ ready }: { ready: boolean }) {
  const enabled = isRoadEnabled() && isRoadRecapEnabled()
  const t = useT()
  const router = useRouter()
  const [shown, setShown] = useState<{ kind: RecapKind; data: RoadResponse } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled || !ready) return
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai'
    const memory = readMemory()
    if (!shouldCheck(memory, dateKeyInTimeZone(new Date(), zone))) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    void (async () => {
      try {
        const res = await fetch(`/api/road?time_zone=${encodeURIComponent(zone)}`, { cache: 'no-store', signal: controller.signal })
        if (!res.ok) return
        const data = (await res.json()) as RoadResponse
        const facts = { today: data.today, startDate: data.recap?.startDate ?? null, doneCount: data.doneCount }
        const fresh = readMemory()
        const kind = decideRecap(facts, fresh)
        writeMemory(nextMemory(fresh, facts, kind))
        if (kind) setShown({ kind, data })
      } catch {
        // 超时或失败：今天不弹，下次打开再查
      } finally {
        clearTimeout(timer)
      }
    })()
    return () => { clearTimeout(timer); controller.abort() }
  }, [enabled, ready])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el || !shown) return
    const cat = pointAt(fractionForPosition(shown.data.position))
    el.scrollTop = Math.max(0, cat.y * (el.clientWidth / ROAD_W) - el.clientHeight * 0.5)
  }, [shown])

  if (!enabled || !shown) return null
  const { kind, data } = shown
  const close = () => setShown(null)
  const labelFor = (m: RoadState['milestones'][number]) => t(`road.milestones.${m.label}` as MessageKey, m.params)
  const scene: SceneMilestone[] = data.milestones.map((m) => ({ status: m.status, label: m.status === 'todo' ? t('road.hidden') : labelFor(m) }))

  const window3 = kind === 'new' ? data.recap?.firstDays ?? data.recap?.lastDays : data.recap?.lastDays
  const eyebrow = t(kind === 'new' ? 'road.recap.newEyebrow' : kind === 'back' ? 'road.recap.backEyebrow' : 'road.recap.milestoneEyebrow')
  const head = kind === 'new'
    ? t('road.recap.newHead')
    : kind === 'back'
      ? t('road.recap.backHead')
      : t('road.recap.milestoneHead', { name: data.lastDone ? labelFor(data.lastDone) : '' })
  const stats: [string | number, string][] = kind === 'back'
    ? [[data.recordDays, t('road.recap.statTotalDays')], [`${data.doneCount}/${data.milestones.length}`, t('road.recap.statMilestones')]]
    : [[window3?.recordDays ?? 0, t('road.recap.statDays')], [window3?.workouts ?? 0, t('road.recap.statWorkouts')], [window3?.meals ?? 0, t('road.recap.statMeals')]]
  const cta = kind === 'new'
    ? { label: t('road.recap.ctaRoad'), go: () => router.push('/settings/road') }
    : kind === 'back'
      ? { label: t('road.recap.ctaLog'), go: close }
      : { label: t('road.recap.ctaShare'), go: () => router.push('/settings/road?share=1') }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center bg-black/60" onClick={close} role="dialog" aria-modal="true" aria-label={eyebrow} data-testid="road-recap">
      <div className="relative flex h-full w-full max-w-[480px] flex-col bg-[#1a1a1a] text-white" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute right-4 top-[calc(0.875rem+env(safe-area-inset-top))] z-10 rounded-full border border-white/30 px-3 py-0.5 text-xs text-gray-300">
          {t('road.recap.skip')}
        </button>
        <div className="px-6 pt-[calc(3rem+env(safe-area-inset-top))]">
          <p className="text-xs text-gray-400">{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-semibold leading-snug">{head}</h2>
        </div>
        <div ref={scrollRef} className="relative mt-4 flex-1 overflow-hidden" aria-hidden="true">
          <RoadScene season={data.season} milestones={scene} position={data.position} catHref={CAT_SRC} startLabel={t('road.startBanner')} className="block w-full h-auto" />
        </div>
        <div className={`grid gap-2 px-5 pt-4 ${stats.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {stats.map(([value, label]) => (
            <div key={label} className="rounded-xl bg-[#262626] px-2 py-2 text-center text-xs text-gray-400">
              <p className="text-lg font-semibold text-white tabular-nums">{value}</p>
              {label}
            </div>
          ))}
        </div>
        <button onClick={cta.go} className="mx-5 mb-[calc(1.25rem+env(safe-area-inset-bottom))] mt-4 rounded-xl bg-white py-3 text-sm font-semibold text-gray-900">
          {cta.label}
        </button>
      </div>
    </div>
  )
}
