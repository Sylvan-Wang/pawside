import { getWeekStartKey, shiftDateKey } from '@/lib/utils'

/**
 * 「我的路」里程碑：只看用户自己的记录，纯规则，不经过 AI。
 *
 * 口径（与 scripts/metrics/first-week.sql 一致）：「有记录的一天」= 这天有任一条训练、饮食、
 * 体重或发给小爪的消息。按有记录的天数算，不按连续天数：断一天不清零，路也不倒退。
 *
 * 里程碑按建档（onboarding）填的内容定：每周训练目标决定「第一周练满」，目标（减脂 / 增肌 / 维持）
 * 决定「按目标的一站」。不设体重类里程碑，避免把体重变成打卡压力。
 */

export type RoadGoal = 'lose_fat' | 'gain_muscle' | 'maintain'

export type MilestoneId =
  | 'start'
  | 'first_record'
  | 'days_3'
  | 'week_target'
  | 'days_7'
  | 'days_14'
  | 'goal_stop'
  | 'days_30'

export type MilestoneStatus = 'done' | 'next' | 'todo'

/** 文案 key 在 road.milestones 下；params 用来填数字。 */
export type MilestoneLabel =
  | 'start'
  | 'firstRecord'
  | 'days'
  | 'weekTarget'
  | 'firstWorkout'
  | 'foodDays'
  | 'workoutTotal'
  | 'weeksInRow'

export interface Milestone {
  id: MilestoneId
  label: MilestoneLabel
  params: Record<string, number>
  status: MilestoneStatus
  current: number
  target: number
}

export interface RoadInput {
  /** 建档完成（user_profiles.onboarding_completed）。 */
  onboarded: boolean
  /** user_profiles.goal，兼容旧的中文值。 */
  goal: string | null
  /** user_profiles.weekly_workout_target，没填就是 null，不编一个默认值。 */
  weeklyTarget: number | null
  /** 每一条记录的日期（YYYY-MM-DD），可以重复。 */
  recordDates: string[]
  /** 每一次训练的日期，一次一条（同一天练两次算两次）。 */
  workoutDates: string[]
  /** 每一条饮食记录的日期，可以重复。 */
  foodDates: string[]
}

export interface RoadState {
  milestones: Milestone[]
  /** 有记录的天数。 */
  recordDays: number
  doneCount: number
  /** 小爪的位置，以里程碑序号为单位：2.5 = 第 3 个和第 4 个里程碑正中间。 */
  position: number
  /** 下一个里程碑的序号；全部走完是 null。 */
  nextIndex: number | null
  /** 最近一个已过的里程碑（按路上的顺序），用在分享图上。 */
  lastDone: Milestone | null
}

const GOAL_ALIASES: Record<string, RoadGoal> = {
  lose_fat: 'lose_fat', 减脂: 'lose_fat',
  gain_muscle: 'gain_muscle', 增肌: 'gain_muscle',
  maintain: 'maintain', 保持: 'maintain',
}

export function normalizeGoal(goal: string | null | undefined): RoadGoal | null {
  return goal ? GOAL_ALIASES[goal] ?? null : null
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/
const validDates = (dates: string[]) => dates.filter((d) => DATE_KEY.test(d))

/** 每周（周一开始）的训练次数里，最多的一周。 */
export function bestWeekCount(workoutDates: string[]): number {
  const perWeek = new Map<string, number>()
  for (const d of validDates(workoutDates)) {
    const week = getWeekStartKey(d)
    perWeek.set(week, (perWeek.get(week) ?? 0) + 1)
  }
  return Math.max(0, ...perWeek.values())
}

/** 连续几周（周一开始）训练次数都 ≥ target，取最长的一段。 */
export function longestWeekStreak(workoutDates: string[], target: number): number {
  const perWeek = new Map<string, number>()
  for (const d of validDates(workoutDates)) {
    const week = getWeekStartKey(d)
    perWeek.set(week, (perWeek.get(week) ?? 0) + 1)
  }
  const hit = [...perWeek.entries()].filter(([, n]) => n >= target).map(([w]) => w).sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const week of hit) {
    run = prev !== null && shiftDateKey(prev, 7) === week ? run + 1 : 1
    best = Math.max(best, run)
    prev = week
  }
  return best
}

type Draft = Omit<Milestone, 'status'>

export function computeRoad(input: RoadInput): RoadState {
  const recordDays = new Set(validDates(input.recordDates)).size
  const foodDays = new Set(validDates(input.foodDates)).size
  const workouts = validDates(input.workoutDates).length
  const goal = normalizeGoal(input.goal)
  const target = input.weeklyTarget != null && input.weeklyTarget > 0 ? input.weeklyTarget : null

  const days = (id: MilestoneId, n: number): Draft =>
    ({ id, label: 'days', params: { n }, current: recordDays, target: n })

  const weekStop: Draft = target === null
    ? { id: 'week_target', label: 'firstWorkout', params: {}, current: workouts, target: 1 }
    : { id: 'week_target', label: 'weekTarget', params: { n: target }, current: bestWeekCount(input.workoutDates), target }

  let goalStop: Draft
  if (goal === 'lose_fat') {
    goalStop = { id: 'goal_stop', label: 'foodDays', params: { n: 14 }, current: foodDays, target: 14 }
  } else if (goal === 'maintain' && target !== null) {
    goalStop = { id: 'goal_stop', label: 'weeksInRow', params: { weeks: 2, n: target }, current: longestWeekStreak(input.workoutDates, target), target: 2 }
  } else {
    goalStop = { id: 'goal_stop', label: 'workoutTotal', params: { n: 10 }, current: workouts, target: 10 }
  }

  const drafts: Draft[] = [
    { id: 'start', label: 'start', params: {}, current: input.onboarded ? 1 : 0, target: 1 },
    { id: 'first_record', label: 'firstRecord', params: {}, current: Math.min(recordDays, 1), target: 1 },
    days('days_3', 3),
    weekStop,
    days('days_7', 7),
    days('days_14', 14),
    goalStop,
    days('days_30', 30),
  ]

  const nextIndex = drafts.findIndex((m) => m.current < m.target)
  const milestones: Milestone[] = drafts.map((m, i) => ({
    ...m,
    current: Math.min(m.current, m.target),
    status: m.current >= m.target ? 'done' : i === nextIndex ? 'next' : 'todo',
  }))

  let position: number
  if (nextIndex === -1) position = milestones.length - 1
  else if (nextIndex === 0) position = 0
  else {
    // 在上一个和下一个里程碑之间，按下一个的完成度往前挪；最多走到 90%，留出「还没到」的距离。
    const next = milestones[nextIndex]
    const ratio = Math.min(0.9, Math.max(0, next.current / next.target))
    position = nextIndex - 1 + ratio
  }

  const doneList = milestones.filter((m) => m.status === 'done')
  const lastDoneIndex = nextIndex === -1 ? milestones.length - 1 : nextIndex - 1
  return {
    milestones,
    recordDays,
    doneCount: doneList.length,
    position,
    nextIndex: nextIndex === -1 ? null : nextIndex,
    lastDone: lastDoneIndex >= 0 ? milestones[lastDoneIndex] : null,
  }
}
