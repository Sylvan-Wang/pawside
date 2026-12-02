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
