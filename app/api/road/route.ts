import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { apiError } from '@/lib/api/response'
import { dateKeyInTimeZone, shiftDateKey } from '@/lib/utils'
import { isRoadEnabled } from '@/lib/road/flag'
import { computeRoad } from '@/lib/road/milestones'
import { seasonFor } from '@/lib/road/geometry'
import { windowCounts } from '@/lib/road/recap'

/**
 * GET /api/road?time_zone=Asia/Shanghai —「我的路」的里程碑状态。
 *
 * 只读本人的记录（RLS 兜底），纯规则计算，不经过 AI。口径同 scripts/metrics/first-week.sql：
 * 训练（Method 训练完成的一次、自由训练 / 有氧）、饮食（新旧两张表）、体重、发给小爪的消息。
 */

const PAGE = 1000
const MAX_PAGES = 10

type Query = { range: (from: number, to: number) => PromiseLike<{ data: Record<string, unknown>[] | null; error: unknown }> }

/** PostgREST 一次最多给 1000 行，翻页读完（最多 1 万行，够算 30 天的里程碑）。 */
async function readAll(build: () => Query, column: string): Promise<string[]> {
  const out: string[] = []
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await build().range(page * PAGE, page * PAGE + PAGE - 1)
    if (error) throw error
    const rows = data ?? []
    for (const row of rows) {
      const value = row[column]
      if (typeof value === 'string') out.push(value)
    }
    if (rows.length < PAGE) break
  }
  return out
}

function zoneOrDefault(value: string | null): string | null {
  const zone = (value ?? 'Asia/Shanghai').trim()
  if (!zone || zone.length > 100) return null
  try {
    dateKeyInTimeZone(new Date(), zone)
    return zone
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  if (!isRoadEnabled()) return apiError('FEATURE_DISABLED', '「我的路」还没开放', 403)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return apiError('UNAUTHORIZED', '未登录', 401)

  const timeZone = zoneOrDefault(new URL(req.url).searchParams.get('time_zone'))
  if (!timeZone) return apiError('VALIDATION_ERROR', 'time_zone 无效', 422)

  try {
    const [profileRes, sessions, workoutLogs, oldFood, newFood, weights, messages] = await Promise.all([
      supabase.from('user_profiles').select('goal,weekly_workout_target,onboarding_completed').eq('id', user.id).maybeSingle(),
      readAll(() => supabase.from('workout_sessions').select('log_date').eq('user_id', user.id).eq('status', 'completed').order('log_date'), 'log_date'),
      readAll(() => supabase.from('workout_logs').select('date').eq('user_id', user.id).order('date'), 'date'),
      readAll(() => supabase.from('food_logs').select('date').eq('user_id', user.id).order('date'), 'date'),
      readAll(() => supabase.from('user_food_logs').select('log_date').eq('user_id', user.id).order('log_date'), 'log_date'),
      readAll(() => supabase.from('body_metrics').select('date').eq('user_id', user.id).order('date'), 'date'),
      readAll(() => supabase.from('coach_messages').select('created_at').eq('user_id', user.id).eq('role', 'user').order('created_at'), 'created_at'),
    ])
    if (profileRes.error) throw profileRes.error
    const profile = profileRes.data

    const messageDates = messages.map((at) => dateKeyInTimeZone(new Date(at), timeZone))
    const workoutDates = [...sessions, ...workoutLogs]
    const foodDates = [...oldFood, ...newFood]
    const recordDates = [...workoutDates, ...foodDates, ...weights, ...messageDates]

    const state = computeRoad({
      onboarded: Boolean(profile?.onboarding_completed),
      goal: profile?.goal ?? null,
      weeklyTarget: profile?.weekly_workout_target ?? null,
      recordDates,
      workoutDates,
      foodDates,
    })
    const today = dateKeyInTimeZone(new Date(), timeZone)
    // 开屏三天回顾用：注册那天、注册后头三天、最近三天（含今天）。只有次数，不含体重和热量。
    const startDate = user.created_at ? dateKeyInTimeZone(new Date(user.created_at), timeZone) : null
    const counted = { record: recordDates, workout: workoutDates, food: foodDates }
    const recap = {
      startDate,
      firstDays: startDate ? windowCounts(startDate, 3, counted) : null,
      lastDays: windowCounts(shiftDateKey(today, -2), 3, counted),
    }
    return NextResponse.json({ ...state, today, season: seasonFor(today), recap })
  } catch {
    return apiError('DATABASE_ERROR', '读取记录失败，请稍后再试', 500)
  }
}
