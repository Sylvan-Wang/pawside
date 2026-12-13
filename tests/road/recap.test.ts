import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  daysBetween,
  decideRecap,
  EMPTY_MEMORY,
  isRoadRecapEnabled,
  nextMemory,
  parseMemory,
  shouldCheck,
  windowCounts,
  type RecapMemory,
} from '@/lib/road/recap'
import { translate } from '@/lib/i18n'

const mem = (over: Partial<RecapMemory> = {}): RecapMemory => ({ ...EMPTY_MEMORY, ...over })
const facts = (today: string, startDate: string | null, doneCount = 2) => ({ today, startDate, doneCount })

describe('开屏三天回顾：开关', () => {
  it('默认关，只有 1 / true 才开', () => {
    expect(isRoadRecapEnabled(undefined)).toBe(false)
    expect(isRoadRecapEnabled('')).toBe(false)
    expect(isRoadRecapEnabled('0')).toBe(false)
    expect(isRoadRecapEnabled('1')).toBe(true)
    expect(isRoadRecapEnabled('true')).toBe(true)
  })
})

describe('开屏三天回顾：什么时候弹', () => {
  it('新用户：注册当天到第 3 天不弹，第 4 天（满 3 天）弹 new', () => {
    for (const today of ['2026-12-01', '2026-12-02', '2026-12-03']) {
      expect(decideRecap(facts(today, '2026-12-01'), mem({ seenDone: 2 }))).toBeNull()
    }
    expect(decideRecap(facts('2026-12-04', '2026-12-01'), mem({ seenDone: 2 }))).toBe('new')
  })

  it('新用户那屏只弹一次；注册超过一周的老用户不弹这一屏', () => {
    expect(decideRecap(facts('2026-12-05', '2026-12-01'), mem({ seenDone: 2, newShown: true }))).toBeNull()
    expect(decideRecap(facts('2026-12-07', '2026-12-01'), mem({ seenDone: 2 }))).toBe('new')
    expect(decideRecap(facts('2026-12-08', '2026-12-01'), mem({ seenDone: 2 }))).toBeNull()
    expect(decideRecap(facts('2026-12-10', '2026-09-01'), mem({ seenDone: 2, lastCheck: '2026-12-09' }))).toBeNull()
  })

  it('隔 3 天以上回来弹 back，隔 1–2 天不弹', () => {
    const old = '2026-09-01'
    expect(decideRecap(facts('2026-12-10', old), mem({ seenDone: 2, lastCheck: '2026-12-08' }))).toBeNull()
    expect(decideRecap(facts('2026-12-10', old), mem({ seenDone: 2, lastCheck: '2026-12-07' }))).toBe('back')
    expect(decideRecap(facts('2027-01-02', old), mem({ seenDone: 2, lastCheck: '2026-12-28' }))).toBe('back')
  })

  it('刚过里程碑优先于另外两种；第一次检查只记下来不弹', () => {
    expect(decideRecap(facts('2026-12-04', '2026-12-01', 3), mem({ seenDone: 2, lastCheck: '2026-11-20' }))).toBe('milestone')
    expect(decideRecap(facts('2026-12-10', '2026-09-01', 5), mem())).toBeNull()
    expect(decideRecap(facts('2026-12-10', '2026-09-01', 5), mem({ seenDone: 5 }))).toBeNull()
  })

  it('同一天最多一次；关掉了永远不弹', () => {
    expect(decideRecap(facts('2026-12-10', '2026-12-07', 9), mem({ seenDone: 1, lastShown: '2026-12-10' }))).toBeNull()
    expect(decideRecap(facts('2026-12-10', '2026-12-07', 9), mem({ seenDone: 1, disabled: true }))).toBeNull()
  })

  it('每天只检查一次：今天查过、弹过或关掉了，就不去拿数据', () => {
    expect(shouldCheck(mem(), '2026-12-10')).toBe(true)
    expect(shouldCheck(mem({ lastCheck: '2026-12-10' }), '2026-12-10')).toBe(false)
    expect(shouldCheck(mem({ lastShown: '2026-12-10' }), '2026-12-10')).toBe(false)
    expect(shouldCheck(mem({ disabled: true }), '2026-12-10')).toBe(false)
  })

  it('检查后记下今天、已过的里程碑数；弹了 new 以后不再弹 new', () => {
    const f = facts('2026-12-04', '2026-12-01', 3)
    expect(nextMemory(mem(), f, null)).toEqual({ ...EMPTY_MEMORY, lastCheck: '2026-12-04', seenDone: 3 })
    const after = nextMemory(mem({ seenDone: 3 }), f, 'new')
    expect(after).toMatchObject({ lastShown: '2026-12-04', newShown: true })
    expect(decideRecap(facts('2026-12-05', '2026-12-01', 3), after)).toBeNull()
  })

  it('本机存的坏数据当作没有', () => {
    expect(parseMemory(null)).toEqual(EMPTY_MEMORY)
    expect(parseMemory('not json')).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"lastCheck":"yesterday","seenDone":"3","disabled":"yes"}')).toEqual(EMPTY_MEMORY)
    expect(parseMemory('{"lastCheck":"2026-12-09","seenDone":3,"disabled":true}')).toMatchObject({ lastCheck: '2026-12-09', seenDone: 3, disabled: true })
  })
})

describe('开屏三天回顾：三天的数字', () => {
  it('只数窗口里的：有记录的天数去重，训练和饮食按条数', () => {
    const dates = {
      record: ['2026-11-30', '2026-12-01', '2026-12-01', '2026-12-03', '2026-12-04', 'bad'],
      workout: ['2026-12-01', '2026-12-03', '2026-12-04'],
      food: ['2026-12-01', '2026-12-01', '2026-12-02', '2026-12-03'],
    }
    expect(windowCounts('2026-12-01', 3, dates)).toEqual({ recordDays: 2, workouts: 2, meals: 4 })
    expect(windowCounts('2026-12-30', 3, { record: ['2026-12-31', '2027-01-01'], workout: [], food: [] }).recordDays).toBe(2)
  })

  it('跨月跨年的天数差', () => {
    expect(daysBetween('2026-11-30', '2026-12-03')).toBe(3)
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
  })
})

describe('开屏三天回顾：文案守规矩', () => {
  it('不写体重和热量，也不提「断了几天」', () => {
    const keys = ['newHead', 'backHead', 'backEyebrow', 'statDays', 'statWorkouts', 'statMeals', 'settingHint'] as const
    for (const locale of ['zh', 'en'] as const) {
      for (const k of keys) {
        const text = translate(locale, `road.recap.${k}`)
        expect(text).not.toMatch(/体重|热量|kcal|断了|weight|calorie|missed|streak/i)
      }
    }
  })

  it('关着开关时首页不请求、不渲染', () => {
    const code = readFileSync('components/road/RecapSplash.tsx', 'utf8')
    expect(code).toContain('isRoadEnabled() && isRoadRecapEnabled()')
    expect(code).toMatch(/if \(!enabled \|\| !ready\) return/)
    expect(code).toMatch(/if \(!enabled \|\| !shown\) return null/)
  })
})
