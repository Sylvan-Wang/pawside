import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

describe('设置主页的中文', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('settings.title')).toBe('设置')
    expect(zh('settings.goalOptions.maintain')).toBe('保持')
    expect(zh('settings.calorieTarget')).toBe('每日热量目标（kcal）')
    expect(zh('settings.saving')).toBe('加载中…')
    expect(zh('settings.methodHint')).toBe('三分化 / 四分化 ›')
    expect(zh('settings.deleteConfirmPrompt', { email: 'a@b.c' })).toBe('请输入你的账号邮箱（a@b.c）确认：')
    expect(zh('settings.toast.weeklyRange', { min: 1, max: 14 })).toBe('每周训练目标须为 1–14 之间的整数')
    expect(zh('settings.toast.calorieRange', { min: 800, max: 6000 })).toBe('每日热量目标须为 800–6000 之间的整数')
    expect(zh('settings.deleteBody')).toBe('删除后，你的账号和所有训练、饮食、身体数据、自评和 AI 反馈都会被永久清除，无法恢复。需要留存的话，请先导出。')
  })

  it('英文模式给英文，占位符都替换掉', () => {
    expect(en('settings.title')).toBe('Settings')
    expect(en('settings.deleteConfirmPrompt', { email: 'a@b.c' })).toBe('Type your account email (a@b.c) to confirm:')
    expect(en('settings.toast.calorieRange', { min: 800, max: 6000 })).toBe('Daily calorie target must be a whole number from 800 to 6000')
  })

  it('页面不再写死中文（只剩旧数据里中文取值的兼容映射）', () => {
    const code = readFileSync('app/settings/page.tsx', 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
      .filter(line => !line.includes('as Record<string, string>)[value'))
      .join('\n')
    expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
  })
})
