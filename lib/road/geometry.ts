/**
 * 「我的路」的画面几何：一条从下往上弯的公路、里程碑在路上的位置、路边植物的位置。
 * 纯计算，不碰 DOM，服务端和测试里都能跑。
 */

export const ROAD_W = 360
export const ROAD_H = 1180
export const ROAD_WIDTH = 46

type Pt = { x: number; y: number }
type Cubic = [Pt, Pt, Pt, Pt]

/** 与草图同一条路：起点在底部，终点在顶部。 */
export const ROAD_PATH_D =
  'M180 1190 C300 1090 300 990 190 925 C80 860 40 790 150 705 C260 620 330 560 225 470 C120 380 30 330 140 235 C250 140 310 100 200 -10'

const SEGMENTS: Cubic[] = (() => {
  const nums = ROAD_PATH_D.replace(/[MC]/g, ' ').trim().split(/\s+/).map(Number)
  const pts: Pt[] = []
  for (let i = 0; i < nums.length; i += 2) pts.push({ x: nums[i], y: nums[i + 1] })
  const segs: Cubic[] = []
  for (let i = 0; i + 3 < pts.length; i += 3) segs.push([pts[i], pts[i + 1], pts[i + 2], pts[i + 3]])
  return segs
})()

function bezier([a, b, c, d]: Cubic, t: number): Pt {
  const u = 1 - t
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  }
}

/** 沿路均匀取样：[累计长度, 点]。 */
const LUT: { len: number; p: Pt }[] = (() => {
  const out: { len: number; p: Pt }[] = []
  let len = 0
  let prev: Pt | null = null
  for (const seg of SEGMENTS) {
    for (let i = prev ? 1 : 0; i <= 200; i++) {
      const p = bezier(seg, i / 200)
      if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y)
      out.push({ len, p })
      prev = p
    }
  }
  return out
})()

export const ROAD_LENGTH = LUT[LUT.length - 1].len

/** f ∈ [0,1]：0 是起点（底部），1 是终点（顶部）。 */
export function pointAt(f: number): Pt {
  const target = Math.min(1, Math.max(0, f)) * ROAD_LENGTH
  let lo = 0
  let hi = LUT.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (LUT[mid].len < target) lo = mid
    else hi = mid
  }
  const a = LUT[lo]
  const b = LUT[hi]
  const k = b.len === a.len ? 0 : (target - a.len) / (b.len - a.len)
  return { x: a.p.x + (b.p.x - a.p.x) * k, y: a.p.y + (b.p.y - a.p.y) * k }
}

/** 前进方向的角度（弧度）。 */
export function angleAt(f: number): number {
  const a = pointAt(f - 0.002)
  const b = pointAt(f + 0.002)
  return Math.atan2(b.y - a.y, b.x - a.x)
}

/** 8 个里程碑在路上的位置（与 lib/road/milestones.ts 的顺序一一对应）。 */
export const MILESTONE_FRACTIONS = [0.07, 0.14, 0.22, 0.31, 0.42, 0.56, 0.71, 0.87] as const

/** 里程碑序号（可以带小数）→ 路上的位置。 */
export function fractionForPosition(position: number): number {
  const last = MILESTONE_FRACTIONS.length - 1
  const p = Math.min(last, Math.max(0, position))
  const i = Math.floor(p)
  if (i >= last) return MILESTONE_FRACTIONS[last]
  return MILESTONE_FRACTIONS[i] + (MILESTONE_FRACTIONS[i + 1] - MILESTONE_FRACTIONS[i]) * (p - i)
}

/** 白脚印：从起点到小爪脚下，左右交替。 */
export function pawprints(toFraction: number, spacing = 13): { x: number; y: number; angle: number }[] {
  const out: { x: number; y: number; angle: number }[] = []
  const step = spacing / ROAD_LENGTH
  let n = 0
  for (let f = MILESTONE_FRACTIONS[0]; f < toFraction - 0.015; f += step, n++) {
    const p = pointAt(f)
    const a = angleAt(f)
    const side = (n % 2 ? 1 : -1) * 7.5
    out.push({ x: p.x + Math.cos(a + Math.PI / 2) * side, y: p.y + Math.sin(a + Math.PI / 2) * side, angle: a })
  }
  return out
}

export function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const ROAD_SAMPLES = LUT.filter((_, i) => i % 6 === 0).map((e) => e.p)
export function distanceToRoad(x: number, y: number): number {
  let best = Infinity
  for (const p of ROAD_SAMPLES) best = Math.min(best, Math.hypot(p.x - x, p.y - y))
  return best
}

/** 路边植物的位置：固定种子，离路至少 52，彼此至少 150，只放 9 株。 */
export const PLANT_SPOTS: { x: number; y: number; scale: number }[] = (() => {
  const r = seededRandom(7)
  const spots: { x: number; y: number; scale: number }[] = []
  for (let tries = 0; spots.length < 9 && tries < 5000; tries++) {
    const x = 24 + r() * 312
    const y = 40 + r() * (ROAD_H - 80)
    const k = r()
    if (distanceToRoad(x, y) > 52 && spots.every((s) => Math.hypot(s.x - x, s.y - y) > 150)) {
      spots.push({ x, y, scale: 0.9 + k * 0.35 })
    }
  }
  return spots
})()

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

/** 北半球、按月份：3–5 春，6–8 夏，9–11 秋，12–2 冬。dateKey 是用户时区的 YYYY-MM-DD。 */
export function seasonFor(dateKey: string): Season {
  const month = Number(dateKey.slice(5, 7))
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

const CJK = /[　-鿿＀-￯]/

/**
 * 路牌宽度（12px 字）。中文按原来的每字 11.5 估；纯英文字窄，按每字 7 估，
 * 否则英文牌子会宽出画面（例如 "2 full weeks in a row" 原来要 260，画面只有 360）。
 */
export function signWidth(label: string): number {
  const perChar = CJK.test(label) ? 11.5 : 7
  return Math.min(SIGN_MAX_W, Math.max(48, [...label].length * perChar + 18))
}

/** 路牌最宽占满画面（左右各留 4），再长的名字靠压字距收进去，不出画面。 */
export const SIGN_MAX_W = ROAD_W - 8

/**
 * 估一行字的宽度（不依赖浏览器测量，服务端和导出 PNG 时结果一致）。
 * 中文和全角按每字约 0.96 个字号，其余按 0.58（和 signWidth 在 12px 下的 11.5 / 7 一致）。
 */
export function estimateTextWidth(text: string, fontSize: number): number {
  let w = 0
  for (const ch of text) w += CJK.test(ch) ? fontSize * 0.96 : fontSize * 0.58
  return w
}

/**
 * 估出来超过 maxWidth 就返回 maxWidth，给 <text textLength> 用（配合 lengthAdjust="spacingAndGlyphs" 压进去）；
 * 放得下返回 undefined，原样画，不改任何现有画面。
 */
export function fitTextLength(text: string, fontSize: number, maxWidth: number): number | undefined {
  return estimateTextWidth(text, fontSize) > maxWidth ? maxWidth : undefined
}

/** 路牌左边的 x：贴着里程碑放在路的一侧，超出画面时往回收，左右各留 4。 */
export function signLeft(x: number, width: number): number {
  const lx = x > ROAD_W / 2 ? x - 34 - width : x + 34
  return Math.min(Math.max(4, lx), ROAD_W - 4 - width)
}
