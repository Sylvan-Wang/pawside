import { describe, expect, it } from 'vitest'
import { computeRoad, longestWeekStreak, bestWeekCount, type RoadInput, type MilestoneLabel } from '@/lib/road/milestones'
import { fractionForPosition, MILESTONE_FRACTIONS, pointAt, ROAD_W, signLeft, signWidth } from '@/lib/road/geometry'
import { translate, type MessageKey } from '@/lib/i18n'
import { dateKeyInTimeZone, shiftDateKey } from '@/lib/utils'

/**
 * 「我的路」开关打开前的检查清单（周计划 #148 周二）：空数据、1 条、100 条、跨月跨年、英文。
 * 结果贴在 #141 下面。
 */

const base: RoadInput = { onboarded: true, goal: 'gain_muscle', weeklyTarget: 3, recordDates: [], workoutDates: [], foodDates: [] }
const days = (start: string, n: number, step = 1) => Array.from({ length: n }, (_, i) => shiftDateKey(start, i * step))

function assertSane(state: ReturnType<typeof computeRoad>) {
  expect(state.milestones).toHaveLength(MILESTONE_FRACTIONS.length)
  expect(state.position).toBeGreaterThanOrEqual(0)
  expect(state.position).toBeLessThanOrEqual(MILESTONE_FRACTIONS.length - 1)
  expect(Number.isFinite(fractionForPosition(state.position))).toBe(true)
  for (const m of state.milestones) {
    expect(m.current).toBeLessThanOrEqual(m.target)
    expect(m.current).toBeGreaterThanOrEqual(0)
  }
  expect(state.milestones.filter(m => m.status === 'next').length).toBe(state.nextIndex === null ? 0 : 1)
}

describe('开关前检查：数据量', () => {
  it('空数据（建了档、一条记录都没有）：只过「出发」，停在出发点，下一个是「第一条记录」', () => {
    const s = computeRoad(base)
    assertSane(s)
    expect(s.recordDays).toBe(0)
    expect(s.doneCount).toBe(1)
    expect(s.nextIndex).toBe(1)
    expect(s.position).toBe(0)
    expect(s.lastDone?.id).toBe('start')
  })

  it('完全空（没建档、没目标、没记录）：不报错，停在起点', () => {
    const s = computeRoad({ onboarded: false, goal: null, weeklyTarget: null, recordDates: [], workoutDates: [], foodDates: [] })
    assertSane(s)
    expect(s.doneCount).toBe(0)
    expect(s.position).toBe(0)
    expect(s.lastDone).toBeNull()
  })

  it('1 条记录：过「第一条记录」，往「3 天」走了 1/3', () => {
    const s = computeRoad({ ...base, recordDates: ['2026-12-08'], foodDates: ['2026-12-08'] })
    assertSane(s)
    expect(s.doneCount).toBe(2)
    expect(s.milestones[2].id).toBe('days_3')
    expect(s.position).toBeCloseTo(1 + 1 / 3, 5)
  })

  it('100 天、每天训练 + 饮食：全部走完，停在终点，最近一站是 30 天', () => {
    const d = days('2026-08-01', 100)
    const s = computeRoad({ ...base, recordDates: [...d, ...d], workoutDates: d, foodDates: d })
    assertSane(s)
    expect(s.recordDays).toBe(100)
    expect(s.nextIndex).toBeNull()
    expect(s.doneCount).toBe(8)
    expect(s.position).toBe(7)
    expect(s.lastDone?.id).toBe('days_30')
  })

  it('100 条记录挤在同一天：只算 1 天', () => {
    const s = computeRoad({ ...base, recordDates: Array(100).fill('2026-12-08') })
    expect(s.recordDays).toBe(1)
  })
})

describe('开关前检查：跨月、跨年', () => {
  it('一周跨两个月（11-30 周一到 12-02）算同一周', () => {
    expect(bestWeekCount(['2026-11-30', '2026-12-01', '2026-12-02'])).toBe(3)
    const s = computeRoad({ ...base, recordDates: ['2026-11-30', '2026-12-01', '2026-12-02'], workoutDates: ['2026-11-30', '2026-12-01', '2026-12-02'] })
    expect(s.milestones.find(m => m.id === 'week_target')?.status).toBe('done')
  })

  it('周日和下周一不算同一周（11-29 周日 / 11-30 周一）', () => {
    expect(bestWeekCount(['2026-11-28', '2026-11-29', '2026-11-30'])).toBe(2)
  })

  it('跨年：12-28 周一到 1-03 算同一周，连续两周练满能跨年', () => {
    expect(bestWeekCount(['2026-12-28', '2026-12-31', '2027-01-03'])).toBe(3)
    const twoWeeks = ['2026-12-21', '2026-12-23', '2026-12-25', '2026-12-28', '2026-12-31', '2027-01-03']
    expect(longestWeekStreak(twoWeeks, 3)).toBe(2)
    const s = computeRoad({ ...base, goal: 'maintain', recordDates: twoWeeks, workoutDates: twoWeeks })
    expect(s.milestones.find(m => m.id === 'goal_stop')?.current).toBe(2)
  })

  it('跨月的记录天数照常累加，断档不清零（11 月 10 天 + 12 月 5 天 = 15 天）', () => {
    const d = [...days('2026-11-01', 10, 2), ...days('2026-12-01', 5)]
    const s = computeRoad({ ...base, recordDates: d })
    expect(s.recordDays).toBe(15)
    expect(s.milestones.find(m => m.id === 'days_14')?.status).toBe('done')
  })

  it('小爪消息按用户时区落到当天：北京 12-08 凌晨 1 点的消息算 12-08，不算 UTC 的 12-07', () => {
    expect(dateKeyInTimeZone(new Date('2026-12-07T17:00:00Z'), 'Asia/Shanghai')).toBe('2026-12-08')
    expect(dateKeyInTimeZone(new Date('2026-12-07T17:00:00Z'), 'America/Los_Angeles')).toBe('2026-12-07')
  })
})

describe('开关前检查：英文', () => {
  const labels: Record<MilestoneLabel, Record<string, number>> = {
    start: {}, firstRecord: {}, days: { n: 30 }, weekTarget: { n: 3 }, firstWorkout: {},
    foodDays: { n: 14 }, workoutTotal: { n: 10 }, weeksInRow: { weeks: 2, n: 3 },
  }

  it('每个里程碑名在英文下都是英文，参数都填上了，长度和中文牌子差不多', () => {
    for (const [label, params] of Object.entries(labels)) {
      const text = translate('en', `road.milestones.${label}` as MessageKey, params)
      expect(text, label).not.toMatch(/[一-龥]/)
      expect(text, label).not.toMatch(/[{}]/)
      expect(text.length, label).toBeLessThanOrEqual(26)
    }
  })

  it('真实计算出来的里程碑在英文下都能出字（三种目标、有无每周目标）', () => {
    for (const goal of ['lose_fat', 'gain_muscle', 'maintain', null]) {
      for (const weeklyTarget of [3, null]) {
        const s = computeRoad({ ...base, goal, weeklyTarget })
        for (const m of s.milestones) {
          const text = translate('en', `road.milestones.${m.label}` as MessageKey, m.params)
          expect(text).not.toMatch(/[一-龥{}]/)
        }
      }
    }
  })

  it('分享图上的句子在英文下参数都填上了', () => {
    expect(translate('en', 'road.shareHeadline', { days: 9, done: 5 })).toBe('9 days, 5 milestones')
    expect(translate('en', 'road.shareSub', { name: '7 days logged' })).toBe('Just passed "7 days logged"')
    expect(translate('en', 'road.subtitle', { n: 1 })).not.toMatch(/[{}]/)
  })

  it('路牌不出画面：中英文、三种目标、每周 3 / 5 次或没填，每个牌子都不用往回收就在画面里', () => {
    for (const locale of ['zh', 'en'] as const) {
      for (const goal of ['lose_fat', 'gain_muscle', 'maintain']) {
        for (const weeklyTarget of [3, 5, null]) {
          const s = computeRoad({ ...base, goal, weeklyTarget })
          s.milestones.forEach((m, i) => {
            if (i === 0) return // 第一个是起点拱门，不是路牌
            const label = translate(locale, `road.milestones.${m.label}` as MessageKey, m.params)
            const p = pointAt(MILESTONE_FRACTIONS[i])
            const w = signWidth(label)
            const raw = p.x > ROAD_W / 2 ? p.x - 34 - w : p.x + 34
            expect(raw, `${locale} ${label}`).toBeGreaterThanOrEqual(0)
            expect(raw + w, `${locale} ${label}`).toBeLessThanOrEqual(ROAD_W)
            expect(signLeft(p.x, w)).toBe(Math.min(Math.max(4, raw), ROAD_W - 4 - w))
          })
        }
      }
    }
  })

  it('中文牌子宽度和改之前一样（每字 11.5）', () => {
    expect(signWidth('记录 3 天')).toBe([...'记录 3 天'].length * 11.5 + 18)
    expect(signWidth('出发')).toBe(48)
    expect(signWidth('2 full weeks in a row')).toBe(21 * 7 + 18)
  })
})
