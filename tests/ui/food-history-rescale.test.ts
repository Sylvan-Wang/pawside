import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { basisOf, rescaleHistoryRow } from '@/lib/food-edit'

// #40：记饮食页从历史一键带入的一行，改重量后营养要跟着变，否则「按填写的确认」会把
// 上次那份的数字存到新重量下。
const rice = basisOf({ weight: '200', calories: '228', protein: '5', carbs: '51.2', fat: '0.4' })

describe('记饮食页：历史带入的一行改重量，营养按比例跟着变（#40）', () => {
  it('200 g 改成 100 g，四项营养减半', () => {
    expect(rescaleHistoryRow(rice, '100')).toEqual({ calories: '114', protein: '2.5', carbs: '25.6', fat: '0.2' })
  })

  it('历史里没有的营养项仍留空，不编数字', () => {
    const legacy = basisOf({ weight: '250', calories: '150', protein: '', carbs: '', fat: '' })
    expect(rescaleHistoryRow(legacy, '500')).toEqual({ calories: '300', protein: '', carbs: '', fat: '' })
  })

  it('没有基准、清空或填错重量时不动营养', () => {
    expect(rescaleHistoryRow(null, '100')).toBeNull()
    expect(rescaleHistoryRow(undefined, '100')).toBeNull()
    expect(rescaleHistoryRow(rice, '')).toBeNull()
    expect(rescaleHistoryRow(rice, '0')).toBeNull()
    expect(rescaleHistoryRow(rice, 'abc')).toBeNull()
  })

  it('页面接上了：带入时记基准，手改营养、改名、选食物库、AI 估算都会清掉基准', () => {
    const page = readFileSync('app/food/FoodPageClient.tsx', 'utf8')
    expect(page).toContain('historyBasis: basisOf(restored)')
    expect(page).toContain('rescaleHistoryRow(food.historyBasis, val)')
    expect(page.match(/historyBasis: null/g)?.length).toBe(4)
    // 改了重量仍要用户再确认一次，确认逻辑不变
    expect(page).toContain('if (!(food.per100g && val) && food.userConfirmed) {')
  })
})
