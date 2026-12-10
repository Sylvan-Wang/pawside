'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import PageHeader from '@/components/PageHeader'
import { CatNote } from '@/components/CatMascot'
import RoadScene, { type SceneMilestone } from '@/components/road/RoadScene'
import { useT } from '@/lib/i18n/use-locale'
import type { MessageKey } from '@/lib/i18n'
import { fractionForPosition, pointAt, ROAD_W, type Season } from '@/lib/road/geometry'
import type { RoadState } from '@/lib/road/milestones'
import { SITE_URL } from '@/lib/site/content'
import { isRoadRecapEnabled, parseMemory, RECAP_STORAGE_KEY } from '@/lib/road/recap'

type RoadResponse = RoadState & { today: string; season: Season }

const CAT_SRC = '/coach-cat/playful.png'
/** 下一个之后再往前最多露出几个名字；更远的只显示问号，不剧透太远。 */
const REVEAL_AHEAD = 2

async function toDataUrl(src: string): Promise<string> {
  const blob = await (await fetch(src)).blob()
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** 把分享图的 SVG 画成 1080×1440 的 PNG。 */
async function svgToPng(svg: SVGSVGElement): Promise<Blob> {
  const xml = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('svg'))
      img.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1440
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function RoadView() {
  const t = useT()
  const [data, setData] = useState<RoadResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [catData, setCatData] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [shareError, setShareError] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const shareRef = useRef<SVGSVGElement>(null)
  const recapEnabled = isRoadRecapEnabled()
  const [recapOn, setRecapOn] = useState(true)

  useEffect(() => {
    if (!recapEnabled) return
    let disabled = false
    try { disabled = parseMemory(window.localStorage.getItem(RECAP_STORAGE_KEY)).disabled } catch { /* 读不到就当开着 */ }
    void Promise.resolve().then(() => setRecapOn(!disabled))
  }, [recapEnabled])

  function toggleRecap() {
    const next = !recapOn
    setRecapOn(next)
    try {
      const memory = parseMemory(window.localStorage.getItem(RECAP_STORAGE_KEY))
      window.localStorage.setItem(RECAP_STORAGE_KEY, JSON.stringify({ ...memory, disabled: !next }))
    } catch { /* 存不下也只影响本机 */ }
  }

  const fetchRoad = useCallback(async () => {
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai'
      const res = await fetch(`/api/road?time_zone=${encodeURIComponent(zone)}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(String(res.status))
      setData(await res.json())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => { void Promise.resolve().then(fetchRoad) }, [fetchRoad])

  const retry = () => {
    setFailed(false)
    void fetchRoad()
  }

  // 打开时把小爪滚到画面中间偏下。
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el || !data) return
    const cat = pointAt(fractionForPosition(data.position))
    el.scrollTop = Math.max(0, cat.y * (el.clientWidth / ROAD_W) - el.clientHeight * 0.55)
  }, [data])

  const labelFor = (m: RoadState['milestones'][number]) =>
    t(`road.milestones.${m.label}` as MessageKey, m.params)

  const scene: SceneMilestone[] = data
    ? data.milestones.map((m, i) => ({
      status: m.status,
      label: m.status === 'todo' && data.nextIndex !== null && i > data.nextIndex + REVEAL_AHEAD ? t('road.hidden') : labelFor(m),
    }))
    : []

  async function openShare() {
    setShareError(false)
    setSharing(true)
    if (!catData) {
      try { setCatData(await toDataUrl(CAT_SRC)) } catch { setShareError(true) }
    }
  }

  // 从开屏回顾点「生成分享图」进来（?share=1）：数据到了直接打开分享图。
  const autoShared = useRef(false)
  useEffect(() => {
    if (!data || autoShared.current) return
    if (new URLSearchParams(window.location.search).get('share') !== '1') return
    autoShared.current = true
    void Promise.resolve().then(openShare)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  async function saveImage() {
    const svg = shareRef.current
    if (!svg || !catData) return
    setSaving(true)
    setShareError(false)
    try {
      const blob = await svgToPng(svg)
      const file = new File([blob], 'pawside-road.png', { type: 'image/png' })
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] })
          return
        } catch (error) {
          if ((error as DOMException)?.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'pawside-road.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setShareError(true)
    } finally {
      setSaving(false)
    }
  }

  if (failed) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title={t('road.title')} back />
        <CatNote title={t('road.loadFailed')} mood="cry" />
        <div className="text-center">
          <button onClick={retry} className="text-sm underline text-gray-500">{t('road.retry')}</button>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PageHeader title={t('road.title')} back />
        <CatNote title={t('road.loading')} mood="avatar-peek" />
      </div>
    )
  }

  const next = data.nextIndex === null ? null : data.milestones[data.nextIndex]
  const total = data.milestones.length
  const shareText = {
    eyebrow: t('road.shareEyebrow'),
    headline: t('road.shareHeadline', { days: data.recordDays, done: data.doneCount }),
    sub: data.lastDone ? t('road.shareSub', { name: labelFor(data.lastDone) }) : t('road.shareSubNone'),
    brand: t('road.shareBrand'),
    url: SITE_URL.replace(/^https?:\/\//, ''),
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-gray-50">
      <PageHeader title={t('road.title')} back />
      <div ref={scrollRef} className="flex-1 overflow-y-auto" data-testid="road-scroll">
        <RoadScene season={data.season} milestones={scene} position={data.position} catHref={CAT_SRC} startLabel={t('road.startBanner')} className="block w-full h-auto" />
      </div>
      <div className="bg-white border-t border-gray-100 px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around text-center text-xs text-gray-500">
          <div><p className="text-lg font-semibold text-gray-900 tabular-nums">{data.recordDays}</p>{t('road.statDays')}</div>
          <div><p className="text-lg font-semibold text-gray-900 tabular-nums">{data.doneCount}/{total}</p>{t('road.statMilestones')}</div>
          <div>
            <p className="text-lg font-semibold text-gray-900 tabular-nums">
              {next ? t('road.statNextValue', { n: next.target - next.current }) : t('road.statAllDone')}
            </p>
            {next ? labelFor(next) : t('road.statNext')}
          </div>
          <button onClick={() => void openShare()} className="rounded-full bg-black px-4 py-2 text-sm text-white">{t('road.share')}</button>
        </div>
        <p className="mt-1 text-center text-[11px] text-gray-400">{data.recordDays === 0 ? t('road.startHint') : t('road.note')}</p>
        {recapEnabled && (
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-gray-100 pt-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-700">{t('road.recap.settingLabel')}</p>
              <p className="text-[11px] leading-4 text-gray-400">{t('road.recap.settingHint')}</p>
            </div>
            <button onClick={toggleRecap} role="switch" aria-checked={recapOn}
              className={`shrink-0 rounded-full px-3 py-1 text-xs ${recapOn ? 'bg-black text-white' : 'border border-gray-300 text-gray-500'}`}>
              {recapOn ? t('road.recap.settingOn') : t('road.recap.settingOff')}
            </button>
          </div>
        )}
      </div>

      {sharing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setSharing(false)}>
          <div className="w-full max-w-[480px] rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">{t('road.shareTitle')}</h2>
              <button onClick={() => setSharing(false)} className="text-sm text-gray-500">{t('road.shareClose')}</button>
            </div>
            <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl shadow-lg">
              <RoadScene season={data.season} milestones={scene} position={data.position}
                catHref={catData ?? CAT_SRC} startLabel={t('road.startBanner')} share={shareText} svgRef={shareRef} className="block w-full h-auto" />
            </div>
            <p className="mt-3 text-center text-xs text-gray-400">{t('road.shareHint')}</p>
            {shareError && <p className="mt-1 text-center text-xs text-red-500">{t('road.shareFailed')}</p>}
            <button onClick={() => void saveImage()} disabled={saving || !catData}
              className="mt-3 w-full rounded-xl bg-black py-3 text-sm font-medium text-white disabled:opacity-50">
              {saving ? t('road.shareSaving') : t('road.shareSave')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
