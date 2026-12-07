import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bestWeekCount, computeRoad, longestWeekStreak, normalizeGoal, type RoadInput } from '@/lib/road/milestones'
import { isRoadEnabled } from '@/lib/road/flag'
import { fractionForPosition, MILESTONE_FRACTIONS, PLANT_SPOTS, distanceToRoad, pawprints, pointAt, ROAD_H, seasonFor } from '@/lib/road/geometry'
import { SITE_FEATURES } from '@/lib/site/features'

const base: RoadInput = { onboarded: true, goal: 'lose_fat', weeklyTarget: 3, recordDates: [], workoutDates: [], foodDates: [] }
const days = (start: string, n: number) => Array.from({ length: n }, (_, i) => {
  const d = new Date(`${start}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + i)
  return d.toISOString().slice(0, 10)
})

describe('「我的路」开关', () => {
  it('默认关，只认 1 / true', () => {
    expect(isRoadEnabled(undefined)).toBe(false)
    expect(isRoadEnabled('0')).toBe(false)
    expect(isRoadEnabled('1')).toBe(true)
    expect(isRoadEnabled('true')).toBe(true)
  })

  it('设置页入口、页面和接口都挂在开关后，首页不放入口', () => {
    expect(readFileSync('app/settings/page.tsx', 'utf8')).toMatch(/isRoadEnabled\(\) && \(\s*<Link href="\/settings\/road"/)
    expect(readFileSync('app/home/page.tsx', 'utf8')).not.toMatch(/isRoadEnabled|\/settings\/road/)
    expect(readFileSync('app/settings/road/page.tsx', 'utf8')).toMatch(/if \(!isRoadEnabled\(\)\) notFound\(\)/)
    expect(readFileSync('app/api/road/route.ts', 'utf8')).toMatch(/if \(!isRoadEnabled\(\)\) return apiError\('FEATURE_DISABLED'/)
  })

  it('官网功能表里有这一条，开关关着时不对外', () => {
    const feature = SITE_FEATURES.find((f) => f.id === 'road-milestones')
    expect(feature?.status).toBe('planned')
    expect(feature?.public).toBe(false)
  })
})

describe('里程碑', () => {
  it('新用户：没建档时停在起点，下一个是「出发」', () => {
    const road = computeRoad({ ...base, onboarded: false })
    expect(road.nextIndex).toBe(0)
    expect(road.position).toBe(0)
    expect(road.doneCount).toBe(0)
    expect(road.lastDone).toBeNull()
  })

  it('按有记录的天数算，同一天多条只算一天，断档不清零', () => {
    const recordDates = ['2026-11-01', '2026-11-01', '2026-11-02', '2026-11-10', '2026-11-20']
    const road = computeRoad({ ...base, recordDates })
    expect(road.recordDays).toBe(4)
    expect(road.milestones.find((m) => m.id === 'days_3')?.status).toBe('done')
  })

  it('示例用户：记录 9 天、一周练满 3 次 → 过 5 个，下一个是「记录 14 天」，位置在第 5、6 个之间', () => {
    const recordDates = days('2026-11-02', 9)
    const workoutDates = ['2026-11-03', '2026-11-05', '2026-11-07']
    const road = computeRoad({ ...base, recordDates, workoutDates, foodDates: recordDates })
    expect(road.milestones.map((m) => m.status)).toEqual(['done', 'done', 'done', 'done', 'done', 'next', 'todo', 'todo'])
    expect(road.milestones[5]).toMatchObject({ id: 'days_14', current: 9, target: 14 })
    expect(road.position).toBeCloseTo(4 + 9 / 14)
    expect(road.lastDone?.id).toBe('days_7')
  })

  it('没填每周目标时不编一个，改成「第一次训练」', () => {
    const road = computeRoad({ ...base, weeklyTarget: null, workoutDates: ['2026-11-03'] })
    const stop = road.milestones.find((m) => m.id === 'week_target')
    expect(stop).toMatchObject({ label: 'firstWorkout', current: 1, target: 1 })
  })

  it('一周练满按周一开始的自然周算', () => {
    // 11-01 是周日，11-02 是周一：分在两周。
    expect(bestWeekCount(['2026-11-01', '2026-11-02', '2026-11-03'])).toBe(2)
    expect(longestWeekStreak(['2026-11-02', '2026-11-03', '2026-11-09', '2026-11-10', '2026-11-23', '2026-11-24'], 2)).toBe(2)
  })

  it('按目标的一站：减脂看饮食天数，增肌看训练次数，维持看连续两周练满', () => {
    expect(computeRoad({ ...base, goal: '减脂' }).milestones[6]).toMatchObject({ label: 'foodDays', target: 14 })
    expect(computeRoad({ ...base, goal: 'gain_muscle' }).milestones[6]).toMatchObject({ label: 'workoutTotal', target: 10 })
    expect(computeRoad({ ...base, goal: 'maintain' }).milestones[6]).toMatchObject({ label: 'weeksInRow', target: 2 })
    expect(computeRoad({ ...base, goal: 'maintain', weeklyTarget: null }).milestones[6]).toMatchObject({ label: 'workoutTotal' })
    expect(normalizeGoal('保持')).toBe('maintain')
    expect(normalizeGoal('别的')).toBeNull()
  })

  it('没有体重类里程碑', () => {
    const labels = computeRoad(base).milestones.map((m) => m.label)
    expect(labels.join(',')).not.toMatch(/weight/i)
  })

  it('全部走完时停在终点，没有下一个', () => {
    const recordDates = days('2026-10-01', 31)
    const workoutDates = days('2026-10-06', 14)
    const road = computeRoad({ ...base, recordDates, workoutDates, foodDates: recordDates })
    expect(road.nextIndex).toBeNull()
    expect(road.doneCount).toBe(8)
    expect(road.position).toBe(7)
  })

  it('跳过的格式不对的日期不算', () => {
    expect(computeRoad({ ...base, recordDates: ['bad', '2026-11-01'] }).recordDays).toBe(1)
  })
})

describe('画面几何', () => {
  it('里程碑从下往上排', () => {
    const ys = MILESTONE_FRACTIONS.map((f) => pointAt(f).y)
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeLessThan(ys[i - 1])
  })

  it('位置换算：整数落在里程碑上，小数在两个之间', () => {
    expect(fractionForPosition(0)).toBe(MILESTONE_FRACTIONS[0])
    expect(fractionForPosition(7)).toBe(MILESTONE_FRACTIONS[7])
    expect(fractionForPosition(4.5)).toBeCloseTo((MILESTONE_FRACTIONS[4] + MILESTONE_FRACTIONS[5]) / 2)
  })

  it('脚印只铺到小爪脚下，起点没有脚印', () => {
    expect(pawprints(MILESTONE_FRACTIONS[0])).toHaveLength(0)
    expect(pawprints(0.5).length).toBeGreaterThan(20)
  })

  it('植物只放几株，不压在路上', () => {
    expect(PLANT_SPOTS.length).toBeGreaterThanOrEqual(6)
    expect(PLANT_SPOTS.length).toBeLessThanOrEqual(9)
    for (const s of PLANT_SPOTS) {
      expect(distanceToRoad(s.x, s.y)).toBeGreaterThan(52)
      expect(s.y).toBeGreaterThan(0)
      expect(s.y).toBeLessThan(ROAD_H)
    }
  })

  it('季节按月份', () => {
    expect(seasonFor('2026-12-02')).toBe('winter')
    expect(seasonFor('2027-02-28')).toBe('winter')
    expect(seasonFor('2027-03-01')).toBe('spring')
    expect(seasonFor('2027-07-15')).toBe('summer')
    expect(seasonFor('2027-10-01')).toBe('autumn')
  })
})
