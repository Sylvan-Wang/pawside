import { shiftDateKey } from '@/lib/utils'

/**
 * 「我的路」开屏三天回顾（#148 第 1 节 4b，按推荐 A 做）。纯规则，不经过 AI。
 *
 * 什么时候弹（草图：claude.ai 上的「小爪三天回顾」）：
 * - 刚过了里程碑：上次检查以后多过了至少一个里程碑。优先于下面两种。
 * - 新用户：注册满 3 天（第 4–7 天）后第一次打开，只弹一次。注册早于一周的老用户不弹这一屏。
 * - 隔了几天回来：距上次打开 ≥ 3 天。只说路还在，不说「你断了几天」。
 * 同一天最多弹一次；每天只检查一次（当天第一次打开首页），所以当天过的里程碑在第二天第一次打开时弹。
 * 用户在「我的路」页关掉后永远不弹。
 *
 * 开关 NEXT_PUBLIC_ROAD_RECAP，默认关；还要「我的路」本身的开关也开着。
 */

export type RecapKind = 'new' | 'back' | 'milestone'

/** 存在本机（localStorage），不进数据库。 */
export interface RecapMemory {
  /** 上次检查的日期（当天第一次打开首页）。 */
  lastCheck: string | null
  /** 上次弹出的日期。 */
  lastShown: string | null
  /** 新用户那屏弹过没有。 */
  newShown: boolean
  /** 上次检查时已过的里程碑数；第一次检查前是 null，第一次只记下来不弹。 */
  seenDone: number | null
  /** 用户关掉了开屏回顾。 */
  disabled: boolean
}

export interface RecapFacts {
  today: string
  /** 注册那天（按用户时区）。 */
  startDate: string | null
  doneCount: number
}

export interface RecapWindow {
  recordDays: number
  workouts: number
  meals: number
}

export const EMPTY_MEMORY: RecapMemory = { lastCheck: null, lastShown: null, newShown: false, seenDone: null, disabled: false }

export const RECAP_STORAGE_KEY = 'pawside.roadRecap'

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export function isRoadRecapEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_ROAD_RECAP): boolean {
  return flag === '1' || flag === 'true'
}

/** b 比 a 晚几天（同一天是 0）。 */
export function daysBetween(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}

/** 读本机存的记忆；坏数据一律当作没有。 */
export function parseMemory(raw: string | null): RecapMemory {
  if (!raw) return { ...EMPTY_MEMORY }
  try {
    const v = JSON.parse(raw) as Partial<RecapMemory>
    const date = (x: unknown) => (typeof x === 'string' && DATE_KEY.test(x) ? x : null)
    return {
      lastCheck: date(v.lastCheck),
      lastShown: date(v.lastShown),
      newShown: v.newShown === true,
      seenDone: typeof v.seenDone === 'number' && Number.isFinite(v.seenDone) ? v.seenDone : null,
      disabled: v.disabled === true,
    }
  } catch {
    return { ...EMPTY_MEMORY }
  }
}

/** 今天还要不要去拿数据：关掉了、今天弹过、今天查过，都不拿，不拖慢打开首页。 */
export function shouldCheck(memory: RecapMemory, today: string): boolean {
  return !memory.disabled && memory.lastShown !== today && memory.lastCheck !== today
}

export function decideRecap(facts: RecapFacts, memory: RecapMemory): RecapKind | null {
  if (memory.disabled || memory.lastShown === facts.today) return null
  if (memory.seenDone !== null && facts.doneCount > memory.seenDone) return 'milestone'
  if (!memory.newShown && facts.startDate) {
    const age = daysBetween(facts.startDate, facts.today)
    if (age >= 3 && age <= 6) return 'new'
  }
  if (memory.lastCheck && daysBetween(memory.lastCheck, facts.today) >= 3) return 'back'
  return null
}

/** 检查完之后要存的记忆。 */
export function nextMemory(memory: RecapMemory, facts: RecapFacts, shown: RecapKind | null): RecapMemory {
  return {
    ...memory,
    lastCheck: facts.today,
    seenDone: facts.doneCount,
    lastShown: shown ? facts.today : memory.lastShown,
    newShown: memory.newShown || shown === 'new',
  }
}

/** [from, from + days - 1] 这几天里：有记录的天数、训练次数、饮食条数。 */
export function windowCounts(
  from: string,
  days: number,
  dates: { record: string[]; workout: string[]; food: string[] },
): RecapWindow {
  const last = shiftDateKey(from, days - 1)
  const inside = (d: string) => DATE_KEY.test(d) && d >= from && d <= last
  return {
    recordDays: new Set(dates.record.filter(inside)).size,
    workouts: dates.workout.filter(inside).length,
    meals: dates.food.filter(inside).length,
  }
}
