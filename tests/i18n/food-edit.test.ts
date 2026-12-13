import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate, type MessageKey } from '@/lib/i18n'

const zh = (k: MessageKey, p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: MessageKey, p?: Record<string, string | number>) => translate('en', k, p)

const PAGE = 'app/food/[id]/edit/page.tsx'

// 页面用到的全部 key
const KEYS: MessageKey[] = [
  'foodEdit.title', 'foodEdit.loading', 'foodEdit.remove', 'foodEdit.namePlaceholder', 'foodEdit.weight',
  'foodEdit.calories', 'foodEdit.protein', 'foodEdit.carbs', 'foodEdit.fat', 'foodEdit.manualNote',
  'food.date', 'food.meal.label', 'food.meal.breakfast', 'food.meal.lunch', 'food.meal.dinner', 'food.meal.snack',
  'food.list.title', 'food.list.add', 'food.row.label', 'food.save.needMeal', 'food.save.needFood',
  'food.save.success', 'food.save.failed', 'food.save.loading', 'food.save.button',
]

describe('编辑饮食页 /food/[id]/edit 的中英文', () => {
  it('中文和改造前页面上的原文逐字一致（开关关掉零变化）', () => {
    const expected: Record<string, string> = {
      'foodEdit.title': '编辑饮食', 'foodEdit.loading': '加载中…', 'foodEdit.remove': '删除',
      'foodEdit.namePlaceholder': '食物名称', 'foodEdit.weight': '重量(g)', 'foodEdit.calories': '热量(kcal)',
      'foodEdit.protein': '蛋白质(g)', 'foodEdit.carbs': '碳水(g)', 'foodEdit.fat': '脂肪(g)',
      'foodEdit.manualNote': '会按你填写的数字保存',
      'food.date': '日期', 'food.meal.label': '餐别', 'food.meal.breakfast': '早餐', 'food.meal.lunch': '午餐',
      'food.meal.dinner': '晚餐', 'food.meal.snack': '加餐', 'food.list.title': '食物列表', 'food.list.add': '+ 添加食物',
      'food.save.needMeal': '请选择餐别', 'food.save.needFood': '至少填写一个食物的名称和重量',
      'food.save.success': '保存成功', 'food.save.failed': '保存失败', 'food.save.loading': '加载中…', 'food.save.button': '保存',
    }
    for (const [k, v] of Object.entries(expected)) expect(zh(k as MessageKey), k).toBe(v)
    expect(zh('food.row.label', { n: 2 })).toBe('食物 2')
  })

  it('英文模式没有中文', () => {
    for (const k of KEYS) expect(en(k, { n: 1 }), k).not.toMatch(/[一-龥]/)
    expect(en('foodEdit.title')).toBe('Edit meal')
  })

  it('页面不再写死中文，存库字段和计算不变', () => {
    const code = readFileSync(PAGE, 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
      .join('\n')
    expect(code.match(/[一-龥]/g)).toBeNull()
    expect(code).toContain('applyFoodEdit(item, key, val)')
    expect(code).toContain("resolution_source: f.foodId ? 'canonical_db' : 'user_override'")
  })
})
