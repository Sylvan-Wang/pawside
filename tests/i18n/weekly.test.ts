import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

describe('周报页的中文', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('weekly.title')).toBe('周报')
    expect(zh('weekly.weekOf', { date: '11-23' })).toBe('11-23 那周')
    expect(zh('weekly.workoutCountValue', { n: 3 })).toBe('3 次')
    expect(zh('weekly.daysLoggedValue', { n: 5 })).toBe('5 / 7 天')
    expect(zh('weekly.types', { types: ['推', '拉'].join(zh('weekly.typesSeparator')) })).toBe('训练类型：推、拉')
    expect(zh('weekly.dailyAvg', { value: 1800, unit: 'kcal' })).toBe('日均 1800 kcal')
    expect(zh('weekly.trendText.volatile')).toBe('波动较大')
    expect(zh('weekly.answered', { answered: 4, total: 7 })).toBe('已回答 4 / 7 天 · 仅为主观自评')
    expect(zh('weekly.reviewNote')).toBe('趋势判断由规则引擎给出，文字复盘将在 AI Composer 阶段接入。')
  })

  it('英文模式给英文，并说明文字反馈目前是中文', () => {
    expect(en('weekly.title')).toBe('Weekly report')
    expect(en('weekly.trendText.insufficient')).toBe('Not enough data')
    expect(en('weekly.answered', { answered: 4, total: 7 })).toBe('Answered 4 / 7 days · self-rated only')
    expect(en('weekly.reviewNote')).toMatch(/in Chinese for now/)
  })

  it('页面不再写死中文', () => {
    const code = readFileSync('app/weekly/page.tsx', 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
      .join('\n')
    expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
  })
})
