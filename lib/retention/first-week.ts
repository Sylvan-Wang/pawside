/**
 * 新手第一周站内回访提示（周计划 #171 周三任务，呼应 #43「新手第一周能练下去」）。
 *
 * 注册后第 2–7 天打开首页时，在本周进度卡里加一句「这周再练 x 次就到你定的目标了」。
 * 只复用已有的本周进度和用户自己定的目标：不弹窗、不发通知、不调用 AI，每天最多出现一次。
 * 挂在 NEXT_PUBLIC_FIRST_WEEK_NUDGE 后，默认关。
 */

export const FIRST_WEEK_NUDGE_STORAGE_KEY = 'pawside.firstWeekNudge.lastShown'

export function isFirstWeekNudgeEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_FIRST_WEEK_NUDGE): boolean {
  return flag === '1' || flag === 'true'
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

function daysBetween(fromKey: string, toKey: string): number {
  const from = Date.UTC(Number(fromKey.slice(0, 4)), Number(fromKey.slice(5, 7)) - 1, Number(fromKey.slice(8, 10)))
  const to = Date.UTC(Number(toKey.slice(0, 4)), Number(toKey.slice(5, 7)) - 1, Number(toKey.slice(8, 10)))
  return Math.round((to - from) / 86_400_000)
}

/** 本周还剩几天（含今天）：周一 7，周日 1。 */
export function daysLeftInWeek(dateKey: string): number {
  const weekday = new Date(Date.UTC(Number(dateKey.slice(0, 4)), Number(dateKey.slice(5, 7)) - 1, Number(dateKey.slice(8, 10)))).getUTCDay()
  return weekday === 0 ? 1 : 8 - weekday
}

export interface FirstWeekNudgeInput {
  /** 注册日（用户本地日期，YYYY-MM-DD）。 */
  signupDateKey: string | null
  /** 今天（用户本地日期，YYYY-MM-DD）。 */
  todayKey: string
  /** 用户自己定的每周目标；没定就不提示（不编一个目标出来）。 */
  weeklyTarget: number | null
  /** 本周已完成次数，和首页「本周训练」卡同一个数。 */
  weeklyDone: number
  /** 上次显示提示的日期；今天已经显示过就不再显示。 */
  lastShownDateKey: string | null
}

/** 返回还差几次；不该提示时返回 null。 */
export function firstWeekNudge(input: FirstWeekNudgeInput): { remaining: number } | null {
  const { signupDateKey, todayKey, weeklyTarget, weeklyDone, lastShownDateKey } = input
  if (!signupDateKey || !DATE_KEY.test(signupDateKey) || !DATE_KEY.test(todayKey)) return null
  const day = daysBetween(signupDateKey, todayKey) + 1 // 注册当天是第 1 天
  if (day < 2 || day > 7) return null
  if (weeklyTarget == null || weeklyTarget <= 0) return null
  const remaining = weeklyTarget - weeklyDone
  if (remaining <= 0) return null
  // 本周剩下的天数（含今天，周一开头，和首页「本周训练」同一口径）不够练完就不提：
  // 周日说「这周再练 5 次」只会让人觉得已经失败了。（开关前检查发现，见 tests/retention/pre-launch.test.ts）
  if (remaining > daysLeftInWeek(todayKey)) return null
  if (lastShownDateKey === todayKey) return null
  return { remaining }
}
