import type { ReactNode, SVGProps } from 'react'
import {
  distanceToRoad, fractionForPosition, MILESTONE_FRACTIONS, PLANT_SPOTS, pawprints, pointAt,
  ROAD_H, ROAD_PATH_D, ROAD_W, ROAD_WIDTH, fitTextLength, seededRandom, signLeft, signWidth, type Season,
} from '@/lib/road/geometry'
import type { MilestoneStatus } from '@/lib/road/milestones'

/**
 * 「我的路」的画：黑色公路从下往上走，路边按季节放几株植物，小爪（奶牛猫）走过的地方留下白脚印。
 * 页面和分享图共用这一个组件；分享图只截小爪附近的一段，并把文字画进 SVG（导出 PNG 时 HTML 不会带上）。
 */

export interface SceneMilestone {
  label: string
  status: MilestoneStatus
}

const GROUND: Record<Season, string> = { spring: '#f2f6ea', summer: '#eaf3e4', autumn: '#f6efe2', winter: '#eef1f4' }
const FONT = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif"

type PlantKind = 'sakura' | 'willow' | 'tuft' | 'tree' | 'lotus' | 'sunflower' | 'ginkgo' | 'maple' | 'reed' | 'pine' | 'plum'
const PLANTS: Record<Season, PlantKind[]> = {
  spring: ['sakura', 'willow', 'tuft'],
  summer: ['tree', 'lotus', 'sunflower', 'tree'],
  autumn: ['ginkgo', 'maple', 'reed'],
  winter: ['pine', 'plum'],
}

function Plant({ kind }: { kind: PlantKind }) {
  switch (kind) {
    case 'sakura':
      return <>
        <path d="M0 0 L0 -22 M0 -14 L-7 -22 M0 -17 L6 -24" stroke="#6b4a3a" strokeWidth={3} strokeLinecap="round" fill="none" />
        {[[-9, -26, 9], [3, -30, 10], [9, -22, 8], [-2, -21, 8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f6c6d3" />)}
        {[[-6, -28], [5, -27], [1, -33]].map(([x, y], i) => <circle key={`d${i}`} cx={x} cy={y} r={1.6} fill="#e88aa4" />)}
      </>
    case 'willow':
      return <>
        <path d="M0 0 Q2 -14 0 -30" stroke="#6b5a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M0 -30 Q${i * 5} -32 ${i * 6} ${-12 + Math.abs(i) * 3}`} stroke="#9cc56a" strokeWidth={1.6} fill="none" />)}
      </>
    case 'tuft':
      return <>
        <path d="M-8 0 Q-6 -10 -3 -14 M0 0 Q0 -12 1 -17 M7 0 Q6 -9 3 -13" stroke="#7fb45a" strokeWidth={2} fill="none" strokeLinecap="round" />
        <circle cx={1} cy={-18} r={2.4} fill="#f2d24a" />
        <circle cx={-3} cy={-15} r={2} fill="#ffffff" stroke="#e6e6e6" strokeWidth={0.5} />
      </>
    case 'tree':
      return <>
        <rect x={-2} y={-16} width={4} height={16} fill="#6b4a3a" rx={1} />
        <circle cx={0} cy={-26} r={14} fill="#5fa35a" />
        <circle cx={-6} cy={-30} r={6} fill="#77b96f" />
      </>
    case 'lotus':
      return <>
        <ellipse cx={0} cy={0} rx={18} ry={6} fill="#bfe0e6" />
        <ellipse cx={-8} cy={-1} rx={6} ry={2.5} fill="#6fae6a" />
        <path d="M4 -2 Q0 -10 4 -14 Q8 -10 4 -2 M4 -2 Q-3 -6 -2 -11 M4 -2 Q11 -6 10 -11" fill="#f3a9c0" stroke="#e57d9e" strokeWidth={0.8} />
      </>
    case 'sunflower':
      return <>
        <path d="M0 0 L0 -24" stroke="#5d9a48" strokeWidth={2.5} />
        <ellipse cx={-5} cy={-11} rx={5} ry={2.5} fill="#5d9a48" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5
          const x = Math.cos(a) * 6
          const y = -28 + Math.sin(a) * 6
          return <ellipse key={i} cx={x} cy={y} rx={3.5} ry={1.8} fill="#f5c518" transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} />
        })}
        <circle cx={0} cy={-28} r={4} fill="#6b4a2a" />
      </>
    case 'ginkgo':
      return <>
        <rect x={-2} y={-14} width={4} height={14} fill="#6b4a3a" rx={1} />
        <path d="M0 -42 L15 -14 L-15 -14 Z" fill="#f0c23b" />
        <path d="M0 -42 L9 -26 L-9 -26 Z" fill="#f6d45e" />
      </>
    case 'maple':
      return <>
        <rect x={-2} y={-14} width={4} height={14} fill="#5a3a2e" rx={1} />
        {[[-7, -24, 9], [6, -26, 10], [0, -33, 9]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#d9583b" />)}
        <circle cx={3} cy={-22} r={5} fill="#e8794f" />
      </>
    case 'reed':
      return <>
        {[[-6, -22], [0, -28], [6, -20]].map(([x, y], i) => <g key={i}>
          <path d={`M${x / 2} 0 Q${x} ${y / 2} ${x} ${y}`} stroke="#b49a6a" strokeWidth={1.5} fill="none" />
          <ellipse cx={x} cy={y - 4} rx={2.2} ry={5} fill="#d6c39a" />
        </g>)}
      </>
    case 'pine':
      return <>
        <rect x={-2} y={-8} width={4} height={8} fill="#5a3a2e" />
        <path d="M0 -40 L13 -20 L-13 -20 Z M0 -30 L16 -8 L-16 -8 Z" fill="#2f5d4a" />
        <path d="M-6 -31 Q0 -35 6 -31 M-9 -20 Q0 -24 9 -20" stroke="#ffffff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </>
    case 'plum':
      return <>
        <path d="M-10 0 Q-6 -14 2 -20 Q8 -24 12 -32 M2 -20 Q-6 -26 -8 -34" stroke="#3b2a24" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        {[[2, -20], [12, -32], [-8, -34], [7, -26], [-4, -27], [-7, -10]].map(([x, y], i) => <g key={i}>
          <circle cx={x} cy={y} r={3} fill="#d84a5e" />
          <circle cx={x} cy={y} r={1} fill="#f7e08a" />
        </g>)}
      </>
  }
}

function Scatter({ season }: { season: Season }) {
  if (season !== 'winter' && season !== 'autumn') return null
  const r = seededRandom(season === 'winter' ? 11 : 5)
  const out: ReactNode[] = []
  const count = season === 'winter' ? 70 : 22
  for (let i = 0; i < count; i++) {
    const x = r() * ROAD_W
    const y = r() * ROAD_H
    const size = r()
    const rot = r() * 180
    if (distanceToRoad(x, y) <= 30) continue
    out.push(season === 'winter'
      ? <circle key={i} cx={x} cy={y} r={1.2 + size * 1.6} fill="#ffffff" stroke="#dfe4ea" strokeWidth={0.4} />
      : <ellipse key={i} cx={x} cy={y} rx={2.6} ry={1.4} fill="#e0b44a" opacity={0.8} transform={`rotate(${rot} ${x} ${y})`} />)
  }
  return <>{out}</>
}

function Paw({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((angle * 180) / Math.PI + 90).toFixed(1)})`}>
      <ellipse cx={0} cy={1.6} rx={3.1} ry={2.6} fill="#ffffff" />
      {[[-3.2, -1.8], [-1.1, -3.6], [1.1, -3.6], [3.2, -1.8]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={1.15} fill="#ffffff" />)}
    </g>
  )
}

/** 起点的小拱门（马拉松起跑那种），立在路的开头；没记录的用户就站在拱门下。 */
function StartArch({ label }: { label: string }) {
  const p = pointAt(MILESTONE_FRACTIONS[0])
  const half = 34
  const top = p.y - 74
  const bw = Math.max(56, [...label].length * 13 + 20)
  return (
    <g>
      <ellipse cx={p.x - half} cy={p.y + 9} rx={7} ry={2.5} fill="#000000" opacity={0.2} />
      <ellipse cx={p.x + half} cy={p.y + 9} rx={7} ry={2.5} fill="#000000" opacity={0.2} />
      <path d={`M${p.x - half} ${p.y + 8} L${p.x - half} ${top + 10} Q${p.x} ${top - 12} ${p.x + half} ${top + 10} L${p.x + half} ${p.y + 8}`}
        stroke="#e4572e" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${p.x - half} ${p.y + 8} L${p.x - half} ${top + 10} Q${p.x} ${top - 12} ${p.x + half} ${top + 10} L${p.x + half} ${p.y + 8}`}
        stroke="#ffffff" strokeWidth={2} strokeDasharray="5 7" fill="none" strokeLinecap="round" />
      <rect x={p.x - bw / 2} y={top - 4} width={bw} height={20} rx={4} fill="#ffffff" stroke="#1a1a1a" strokeWidth={1.5} />
      <text x={p.x} y={top + 10.5} textAnchor="middle" fontSize={12} fontWeight={700} fontFamily={FONT} fill="#1a1a1a">{label}</text>
      <path d={`M${p.x - half} ${top + 6} l-10 -3 l10 -5 Z`} fill="#f2c14e" />
      <path d={`M${p.x + half} ${top + 6} l10 -3 l-10 -5 Z`} fill="#4a90c2" />
    </g>
  )
}

/** 分享图上方文字左右各留 18。 */
const SHARE_TEXT_MAX = ROAD_W - 36

/**
 * 单行 SVG 文字：估出来放不下 max 时压字距收进去（英文和很长的名字），放得下就是普通 <text>。
 * 不换行、不截断，保证分享图上名字完整。
 */
function FitText({ max, children, fontSize, ...rest }: SVGProps<SVGTextElement> & { max: number; children: string; fontSize: number }) {
  const length = fitTextLength(children, fontSize, max)
  return (
    <text {...rest} fontSize={fontSize} {...(length === undefined ? {} : { textLength: length, lengthAdjust: 'spacingAndGlyphs' })}>
      {children}
    </text>
  )
}

function Marker({ fraction, label, status }: { fraction: number; label: string; status: MilestoneStatus }) {
  const p = pointAt(fraction)
  const left = p.x > ROAD_W / 2
  const tw = signWidth(label)
  const lx = signLeft(p.x, tw)
  const todo = status === 'todo'
  return (
    <g>
      {status === 'done' && <>
        <circle cx={p.x} cy={p.y} r={10} fill="#ffffff" />
        <path d={`M${p.x - 4.5} ${p.y} l3 3.2 l6 -6.5`} stroke="#1a1a1a" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {status === 'next' && <circle cx={p.x} cy={p.y} r={10} fill="none" stroke="#ffffff" strokeWidth={2.2} strokeDasharray="3 3" className="road-pulse" />}
      {todo && <circle cx={p.x} cy={p.y} r={6} fill="#6d6d6d" />}
      <path d={`M${left ? p.x - 24 : p.x + 24} ${p.y} L${left ? lx + tw : lx} ${p.y}`} stroke={todo ? '#a7aba3' : '#1a1a1a'} strokeWidth={1.5} />
      <rect x={lx} y={p.y - 12} width={tw} height={24} rx={6} fill={todo ? '#e4e6e1' : '#ffffff'} stroke={todo ? '#c9ccc5' : '#1a1a1a'} strokeWidth={1.5} />
      <FitText max={tw - 12} x={lx + tw / 2} y={p.y + 4.5} textAnchor="middle" fontSize={12} fontFamily={FONT} fontWeight={todo ? 400 : 700} fill={todo ? '#8a8e86' : '#1a1a1a'}>{label}</FitText>
    </g>
  )
}

export interface ShareText {
  eyebrow: string
  headline: string
  sub: string
  brand: string
  url: string
}

export default function RoadScene({
  season, milestones, position, catHref, startLabel, share, className, svgRef,
}: {
  season: Season
  milestones: SceneMilestone[]
  position: number
  /** 小爪图片；导出 PNG 时必须是 data: 地址。 */
  catHref: string
  /** 起点拱门上的字；第一个里程碑（出发）的牌子由拱门代替。 */
  startLabel: string
  /** 给了就画成 3:4 分享图。 */
  share?: ShareText
  className?: string
  svgRef?: React.Ref<SVGSVGElement>
}) {
  const catF = fractionForPosition(position)
  const cat = pointAt(catF)
  const kinds = PLANTS[season]
  const ground = GROUND[season]
  const y0 = Math.min(ROAD_H - 480, Math.max(0, cat.y - 290))
  const viewBox = share ? `0 ${y0} ${ROAD_W} 480` : `0 0 ${ROAD_W} ${ROAD_H}`
  const fadeId = `road-fade-${season}`

  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} className={className}
      role={share ? undefined : 'img'} aria-hidden={share ? true : undefined}>
      <rect x={0} y={-20} width={ROAD_W} height={ROAD_H + 40} fill={ground} />
      <Scatter season={season} />
      <path d={ROAD_PATH_D} stroke="#0f0f0f" strokeWidth={ROAD_WIDTH + 4} fill="none" strokeLinecap="round" opacity={0.12} transform="translate(0 4)" />
      <path d={ROAD_PATH_D} stroke="#1a1a1a" strokeWidth={ROAD_WIDTH} fill="none" strokeLinecap="round" />
      {PLANT_SPOTS.map((s, i) => (
        <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) scale(${s.scale.toFixed(2)})`}>
          <ellipse cx={0} cy={1} rx={12} ry={2.5} fill="#000000" opacity={0.06} />
          <Plant kind={kinds[i % kinds.length]} />
        </g>
      ))}
      {pawprints(catF).map((p, i) => <Paw key={i} {...p} />)}
      {milestones.map((m, i) => i === 0 ? null : <Marker key={i} fraction={MILESTONE_FRACTIONS[i]} label={m.label} status={m.status} />)}
      <StartArch label={startLabel} />
      <ellipse cx={cat.x} cy={cat.y + 6} rx={20} ry={4} fill="#000000" opacity={0.25} />
      <image href={catHref} x={cat.x - 32} y={cat.y - 50} width={64} height={62} />
      {share && <>
        <defs>
          <linearGradient id={fadeId} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={ground} stopOpacity={1} />
            <stop offset={0.75} stopColor={ground} stopOpacity={1} />
            <stop offset={1} stopColor={ground} stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect x={0} y={y0} width={ROAD_W} height={140} fill={`url(#${fadeId})`} />
        <FitText max={SHARE_TEXT_MAX} x={18} y={y0 + 30} fontSize={12} fontFamily={FONT} fill="#555555">{share.eyebrow}</FitText>
        <FitText max={SHARE_TEXT_MAX} x={18} y={y0 + 62} fontSize={26} fontWeight={700} fontFamily={FONT} fill="#1f1f1f">{share.headline}</FitText>
        <FitText max={SHARE_TEXT_MAX} x={18} y={y0 + 86} fontSize={12} fontFamily={FONT} fill="#555555">{share.sub}</FitText>
        <rect x={0} y={y0 + 440} width={ROAD_W} height={40} fill="#1a1a1a" />
        <text x={18} y={y0 + 465} fontSize={15} fontWeight={700} fontFamily={FONT} fill="#ffffff">{share.brand}</text>
        <text x={ROAD_W - 18} y={y0 + 465} fontSize={12} textAnchor="end" fontFamily={FONT} fill="#ffffff">{share.url}</text>
      </>}
    </svg>
  )
}
