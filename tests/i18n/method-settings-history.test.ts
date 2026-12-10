import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'
import { methodDayName, methodEquipmentLabelEn, methodLibraryDescription, methodLibraryName } from '@/lib/i18n/method-library'
import { methodDescription, methodShortName } from '@/lib/method-display'
import { evaluateMethodEquipmentFit } from '@/lib/method-availability'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

function codeWithoutComments(path: string) {
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
    .join('\n')
}

describe('设置 → 训练方法页', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('methodSettings.title')).toBe('训练方法')
    expect(zh('methodSettings.loading')).toBe('正在读取训练方法…')
    expect(zh('methodSettings.currentLine', { name: '三分化' })).toBe('当前使用：三分化。切换不会删除任何训练记录。')
    expect(zh('methodSettings.currentLine', { name: zh('methodSettings.noneEnabled') })).toBe('当前使用：未启用。切换不会删除任何训练记录。')
    expect(zh('methodSettings.needs', { label: '健身房器械' })).toBe('需要健身房器械')
    expect('推' + zh('methodSettings.optionalSuffix') + ' · ' + zh('methodSettings.exerciseCount', { n: 5 })).toBe('推（可选） · 5 个动作')
    expect(zh('methodSettings.switchTo', { name: '四分化' })).toBe('切换到四分化')
    expect(zh('methodSettings.switched', { name: '四分化' })).toBe('已切换到四分化')
    expect(zh('methodSettings.fromTo', { from: '三分化', to: '四分化' })).toBe('将从「三分化」切换到「四分化」。')
    expect(zh('methodSettings.startNew', { to: '四分化' })).toBe('将开始「四分化」。')
    expect(zh('methodSettings.endActive')).toBe('正在进行的训练会按已记录的部分保存并结束')
    expect(zh('methodSettings.confirm')).toBe('确认切换')
  })

  it('中文模式下方法名、简介、训练日名原样显示', () => {
    expect(methodLibraryName('four_split_2026', '四分化', 'zh')).toBe('四分化')
    expect(methodLibraryDescription('four_split_2026', '胸 → 背', 'zh')).toBe('胸 → 背')
    expect(methodDayName('push', '推', 'zh')).toBe('推')
  })

  it('英文模式：已知的方法和训练日给英文，新导入的退回中文', () => {
    expect(methodLibraryName('ksw_tcy_three_split_2026', '三分化', 'en')).toBe('3-way split')
    expect(methodLibraryName('home_dumbbell_five_2026', '居家轻力量·小器械版', 'en')).toBe('Home strength · dumbbells')
    expect(methodLibraryName('new_method', '新方法', 'en')).toBe('新方法')
    expect(methodLibraryName(null, '训练方法', 'en')).toBe('训练方法')
    expect(methodDayName('core', '腹肌', 'en')).toBe('Abs')
    expect(methodDayName('new_day', '新日', 'en')).toBe('新日')
    expect(methodLibraryDescription('new_method', '数据库简介', 'en')).toBe('数据库简介')
    expect(methodLibraryDescription('four_split_2026', null, 'en')).toBeNull()
    expect(methodLibraryDescription('ksw_tcy_three_split_2026', methodDescription('ksw_tcy_three_split_2026', null), 'en')).toMatch(/^Push → Pull → Legs/)
  })

  it('有中文短名的方法都有英文名，器械要求三档都有英文', () => {
    for (const key of ['ksw_tcy_three_split_2026', 'four_split_2026']) {
      expect(methodShortName(key, null)).not.toBe('训练方法')
      expect(methodLibraryName(key, methodShortName(key, null), 'en')).not.toMatch(/[一-龥]/)
    }
    for (const level of ['home_bodyweight', 'basic_equipment', 'full_gym']) {
      expect(evaluateMethodEquipmentFit('home_bodyweight', level).requirement_label).toMatch(/[一-龥]/)
      expect(methodEquipmentLabelEn(level)).toBeTruthy()
    }
    expect(en('methodSettings.equipmentMessage', { label: methodEquipmentLabelEn('full_gym')! })).toBe('This method needs gym equipment. Switch anyway?')
  })

  it('页面不再写死中文', () => {
    expect(codeWithoutComments('app/settings/method/page.tsx').match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
  })
})

describe('历史记录列表页 /history', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('historyList.title')).toBe('历史记录')
    expect(zh('historyList.emptyHint')).toBe('还没有数据，快去记录吧～')
    expect(zh('historyList.workouts') + '力量' + zh('historyList.separator') + '有氧 · ' + zh('historyList.minutes', { n: 60 })).toBe('训练：力量、有氧 · 60 分钟')
    expect(zh('historyList.body') + zh('historyList.recorded')).toBe('身体数据：已记录')
    expect(zh('historyList.pageOf', { page: 1, total: 3 })).toBe('第 1 / 3 页')
  })

  it('英文模式给英文', () => {
    expect(en('historyList.title')).toBe('History')
    expect(en('historyList.minutes', { n: 60 })).toBe('60 min')
    expect(en('historyList.pageOf', { page: 1, total: 3 })).toBe('Page 1 of 3')
  })

  it('页面不再写死中文，餐次名跟着语言走', () => {
    const code = codeWithoutComments('app/history/page.tsx')
    expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g)).toBeNull()
    expect(code).toContain('mealTypeLabel(f.meal_type, locale)')
  })
})
