import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

describe('当日记录（每日小结）页的中文', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('history.title')).toBe('当日记录')
    expect(zh('history.minutes', { n: 45 })).toBe('45 分钟')
    expect(zh('history.protein', { g: 20 })).toBe('蛋白质 20g')
    expect(zh('history.nutritionPending')).toBe('营养待补')
    expect(zh('history.review')).toBe('AI 今日复盘')
    expect(zh('history.feedbackUnavailable')).toBe('当前复盘缺少可追溯信息，暂不能评价')
    expect(zh('history.reviewInsufficient')).toBe('这一天还没有记录，没有内容可以复盘。')
  })

  it('英文模式给英文，并注明每日小结目前是中文', () => {
    expect(en('history.title')).toBe('Day log')
    expect(en('history.minutes', { n: 45 })).toBe('45 min')
    expect(en('history.review')).toMatch(/in Chinese for now/)
  })

  it('页面不再写死中文', () => {
    const code = readFileSync('app/history/[date]/page.tsx', 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
      .join('\n')
    expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
  })
})

describe('当日记录页的餐次名和动作行', () => {
  it('餐次名：中文不变；英文模式新旧两种存法都给英文', async () => {
    const { mealTypeLabel } = await import('@/lib/nutrition/meal-label')
    expect(mealTypeLabel('lunch')).toBe('午餐')
    expect(mealTypeLabel('午餐')).toBe('午餐')
    expect(mealTypeLabel('lunch', 'en')).toBe('Lunch')
    expect(mealTypeLabel('加餐', 'en')).toBe('Snack')
    expect(mealTypeLabel('夜宵', 'en')).toBe('夜宵')
  })

  it('动作行：中文默认不变，英文模式单位和动作名都是英文', async () => {
    const { describeLoggedExercise } = await import('@/lib/workout-log-summary')
    const bench = { name: '哑铃平板卧推', sets: [{ reps: 8, weight_kg: 20 }, { reps: 6, weight_kg: 22.5 }] }
    expect(describeLoggedExercise(bench)).toBe('哑铃平板卧推 · 2 组 · 8/6 次 · 最高 22.5 kg')
    expect(describeLoggedExercise(bench, 'en')).toBe('Dumbbell Bench Press · 2 sets · 8/6 reps · top 22.5 kg')
    expect(describeLoggedExercise({ name: '哑铃平板卧推', sets: 3, reps: '10' }, 'en')).toBe('Dumbbell Bench Press · 3 sets × 10')
    const run = { name: '跑步机慢跑', sets: [{ duration_seconds: 1800, distance_m: 5000 }] }
    expect(describeLoggedExercise(run)).toContain('配速')
    const runEn = describeLoggedExercise(run, 'en')
    expect(runEn).toContain('30 min · 5 km · pace 6\'00"/km')
    expect(runEn).not.toMatch(/[一-龥]/)
  })
})
