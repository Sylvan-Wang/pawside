import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { firstWeekNudge, isFirstWeekNudgeEnabled } from '@/lib/retention/first-week'
import { translate } from '@/lib/i18n'

const base = {
  signupDateKey: '2026-12-14',
  todayKey: '2026-12-15',
  weeklyTarget: 3,
  weeklyDone: 1,
  lastShownDateKey: null,
}

describe('新手第一周回访提示', () => {
  it('开关默认关', () => {
    expect(isFirstWeekNudgeEnabled(undefined)).toBe(false)
    expect(isFirstWeekNudgeEnabled('')).toBe(false)
    expect(isFirstWeekNudgeEnabled('1')).toBe(true)
  })

  it('只在注册后第 2–7 天出现', () => {
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-14' })).toBeNull() // 第 1 天
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-15' })).toEqual({ remaining: 2 }) // 第 2 天
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-20', weeklyDone: 2 })).toEqual({ remaining: 1 }) // 第 7 天（周日，只剩 1 天，差 1 次才提）
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-21' })).toBeNull() // 第 8 天
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-29', todayKey: '2027-01-02' })).toEqual({ remaining: 2 }) // 跨年
  })

  it('没定目标、已达标、今天已经提示过，都不出现', () => {
    expect(firstWeekNudge({ ...base, weeklyTarget: null })).toBeNull()
    expect(firstWeekNudge({ ...base, weeklyDone: 3 })).toBeNull()
    expect(firstWeekNudge({ ...base, weeklyDone: 5 })).toBeNull()
    expect(firstWeekNudge({ ...base, lastShownDateKey: '2026-12-15' })).toBeNull()
    expect(firstWeekNudge({ ...base, lastShownDateKey: '2026-12-14' })).toEqual({ remaining: 2 })
  })

  it('日期不合法就不出现', () => {
    expect(firstWeekNudge({ ...base, signupDateKey: null })).toBeNull()
    expect(firstWeekNudge({ ...base, signupDateKey: 'bad' })).toBeNull()
  })

  it('文案不带愧疚和催促，中英文占位符都替换', () => {
    const zh = translate('zh', 'home.cards.firstWeekNudge', { n: 2 })
    const en = translate('en', 'home.cards.firstWeekNudge', { n: 2 })
    expect(zh).toBe('新手第一周：这周再练 2 次就到你定的目标了，休息日照常休息。')
    expect(en).toContain('2 more')
    for (const text of [zh, en]) expect(text).not.toMatch(/欠|落后|失败|必须|behind|fail|must|owe/i)
  })

  it('不弹窗、不发通知、不调用 AI；首页只在开关打开时计算', () => {
    const lib = readFileSync('lib/retention/first-week.ts', 'utf8')
    expect(lib).not.toMatch(/^import /m)
    const home = readFileSync('app/home/page.tsx', 'utf8')
    expect(home).toMatch(/if \(isFirstWeekNudgeEnabled\(\)\)/)
    expect(home).not.toMatch(/Notification\.|showNotification|window\.alert/)
  })
})
