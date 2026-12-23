import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { daysLeftInWeek, firstWeekNudge } from '@/lib/retention/first-week'
import { translate } from '@/lib/i18n'
import { getWeekStartKey, shiftDateKey } from '@/lib/utils'

/**
 * 新手第一周回访提示：开关 NEXT_PUBLIC_FIRST_WEEK_NUDGE 打开前的检查清单（周计划 #191 周四任务，同 #159 做法）。
 * 逐条列边界情况；每条的结论写在测试名里。结果贴在 PR 说明。
 */

// 2026-12-14 是周一。
const base = { signupDateKey: '2026-12-14', todayKey: '2026-12-15', weeklyTarget: 3, weeklyDone: 0, lastShownDateKey: null }

describe('开关前检查：本周剩余天数', () => {
  it('daysLeftInWeek 和首页「本周训练」同一口径（周一开头）', () => {
    for (let i = 0; i < 7; i += 1) {
      const day = shiftDateKey('2026-12-14', i)
      expect(getWeekStartKey(day)).toBe('2026-12-14')
      expect(daysLeftInWeek(day)).toBe(7 - i)
    }
    expect(daysLeftInWeek('2027-01-03')).toBe(1) // 跨年的周日
  })

  it('剩下的天不够练完就不提（修掉的问题：周日不说「再练 5 次」）', () => {
    // 周六注册，周日是第 2 天，目标 5、本周 0 次
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-19', todayKey: '2026-12-20', weeklyTarget: 5 })).toBeNull()
    // 同一天，目标 1：今天还能练，照常提
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-19', todayKey: '2026-12-20', weeklyTarget: 1 })).toEqual({ remaining: 1 })
    // 周四（剩 4 天）差 4 次：提；差 5 次：不提
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-17', weeklyTarget: 4 })).toEqual({ remaining: 4 })
    expect(firstWeekNudge({ ...base, todayKey: '2026-12-17', weeklyTarget: 5 })).toBeNull()
  })
})

describe('开关前检查：注册日和周的交界', () => {
  it('周日注册：第 2 天是新的一周，按新一周的次数算', () => {
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-20', todayKey: '2026-12-21', weeklyDone: 0 })).toEqual({ remaining: 3 })
  })

  it('跨月、跨年都按天数算第几天', () => {
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-11-30', todayKey: '2026-12-01' })).toEqual({ remaining: 3 })
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-31', todayKey: '2027-01-01', weeklyTarget: 2 })).toEqual({ remaining: 2 })
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-31', todayKey: '2027-01-06' })).toEqual({ remaining: 3 }) // 第 7 天
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-31', todayKey: '2027-01-07' })).toBeNull() // 第 8 天
  })

  it('设备时间比注册日早（换时区、改系统时间）：不提，不报错', () => {
    expect(firstWeekNudge({ ...base, signupDateKey: '2026-12-15', todayKey: '2026-12-14' })).toBeNull()
  })
})

describe('开关前检查：目标和次数', () => {
  it('目标为 0、负数、没定：不提', () => {
    expect(firstWeekNudge({ ...base, weeklyTarget: 0 })).toBeNull()
    expect(firstWeekNudge({ ...base, weeklyTarget: -1 })).toBeNull()
    expect(firstWeekNudge({ ...base, weeklyTarget: null })).toBeNull()
  })

  it('一天记了两条训练也算两次（和首页卡片同一个数），超额不提', () => {
    expect(firstWeekNudge({ ...base, weeklyDone: 2 })).toEqual({ remaining: 1 })
    expect(firstWeekNudge({ ...base, weeklyDone: 4 })).toBeNull()
  })
})

describe('开关前检查：文案', () => {
  it('n = 1 时中英文都通顺', () => {
    expect(translate('zh', 'home.cards.firstWeekNudge', { n: 1 })).toBe('新手第一周：这周再练 1 次就到你定的目标了，休息日照常休息。')
    expect(translate('en', 'home.cards.firstWeekNudge', { n: 1 })).toContain('1 more this week')
  })
})

describe('开关前检查：首页接入', () => {
  const home = readFileSync('app/home/page.tsx', 'utf8')

  it('读不了本地存储时整段吞掉，不影响首页加载', () => {
    const block = home.slice(home.indexOf('if (isFirstWeekNudgeEnabled())'))
    expect(block.indexOf('try {')).toBeLessThan(block.indexOf('localStorage'))
  })

  it('提示放在本周进度卡里，不是弹窗', () => {
    expect(home).toContain('data-testid="first-week-nudge"')
    expect(home).not.toMatch(/Notification\.|showNotification|window\.alert|confirm\(/)
  })
})
