import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate, type MessageKey } from '@/lib/i18n'

const zh = (k: MessageKey) => translate('zh', k)
const en = (k: MessageKey) => translate('en', k)

const GIRTH = ['chest_cm', 'waist_cm', 'hip_cm', 'left_arm_cm', 'right_arm_cm', 'left_thigh_cm', 'right_thigh_cm', 'left_calf_cm', 'right_calf_cm'] as const

describe('体重体测页 /body-metrics 的中英文', () => {
  it('中文和改造前页面上的原文一致（开关关掉零变化）', () => {
    expect(zh('bodyMetrics.title')).toBe('记录身体数据')
    expect(zh('bodyMetrics.bodyFat')).toBe('体脂率（可选）')
    expect(zh('bodyMetrics.girthTitle')).toBe('围度数据（可选）')
    expect(zh('bodyMetrics.girth.left_calf_cm')).toBe('左小腿围（cm）')
    expect(zh('bodyMetrics.addCustom')).toBe('+ 添加自定义指标')
    expect(zh('bodyMetrics.needOneField')).toBe('请至少填写一个字段')
    expect(zh('bodyMetrics.customNeedsValue')).toBe('自定义指标若有名称则必须填写数值')
    expect(zh('bodyMetrics.notesPlaceholder')).toBe('晚饭后测量…')
  })

  it('英文模式全部是英文，围度保留 cm 单位', () => {
    const keys: MessageKey[] = [
      'bodyMetrics.title', 'bodyMetrics.date', 'bodyMetrics.basic', 'bodyMetrics.weight', 'bodyMetrics.bodyFat',
      'bodyMetrics.muscleMass', 'bodyMetrics.girthTitle', 'bodyMetrics.customTitle', 'bodyMetrics.addCustom',
      'bodyMetrics.noCustom', 'bodyMetrics.customName', 'bodyMetrics.customValue', 'bodyMetrics.notes',
      'bodyMetrics.notesPlaceholder', 'bodyMetrics.save', 'bodyMetrics.loading', 'bodyMetrics.needOneField',
      'bodyMetrics.customNeedsValue', 'bodyMetrics.saved', 'bodyMetrics.saveFailed',
    ]
    for (const k of keys) expect(en(k), k).not.toMatch(/[一-龥]/)
    for (const g of GIRTH) {
      expect(en(`bodyMetrics.girth.${g}`)).toMatch(/\(cm\)$/)
      expect(en(`bodyMetrics.girth.${g}`)).not.toMatch(/[一-龥]/)
    }
    expect(en('bodyMetrics.title')).toBe('Log body measurements')
  })

  it('页面不再写死中文，存库仍按 kg 换算', () => {
    const code = readFileSync('app/body-metrics/page.tsx', 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
      .join('\n')
    expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
    expect(code).toContain('const LB_TO_KG = 0.453592')
  })
})
