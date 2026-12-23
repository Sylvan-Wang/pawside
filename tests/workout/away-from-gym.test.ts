import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  AWAY_FROM_GYM_STORAGE_KEY,
  awayWorkoutHref,
  clearAway,
  freeTypeForSplit,
  freeTypeValueFromParam,
  isAwayFromGymEnabled,
  isAwayOn,
  markAway,
} from '@/lib/workout/away-from-gym'
import { FREE_WORKOUT_TYPES } from '@/lib/workout/free-workout-types'
import { SPLIT_LABELS } from '@/lib/split-labels'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => { map.set(key, value) },
    removeItem: (key: string) => { map.delete(key) },
    map,
  }
}

describe('「今天不在健身房」开关', () => {
  it('默认关，只认 1 / true', () => {
    expect(isAwayFromGymEnabled(undefined)).toBe(false)
    expect(isAwayFromGymEnabled('')).toBe(false)
    expect(isAwayFromGymEnabled('0')).toBe(false)
    expect(isAwayFromGymEnabled('1')).toBe(true)
    expect(isAwayFromGymEnabled('true')).toBe(true)
  })
})

describe('训练日 → 自由训练类型', () => {
  it('推拉腿映射到对应部位', () => {
    expect(freeTypeForSplit('push')).toBe('chest')
    expect(freeTypeForSplit('pull')).toBe('back')
    expect(freeTypeForSplit('legs')).toBe('legs')
    expect(freeTypeForSplit('comfort_cardio')).toBe('cardio')
  })

  it('每个已知训练日都有映射，且映射到合法的自由训练类型', () => {
    const keys = new Set(FREE_WORKOUT_TYPES.map((option) => option.key))
    for (const split of Object.keys(SPLIT_LABELS)) {
      const type = freeTypeForSplit(split)
      expect(type, split).not.toBeNull()
      expect(keys.has(type!), split).toBe(true)
    }
  })

  it('不认识的 key 不预选', () => {
    expect(freeTypeForSplit('mystery')).toBeNull()
    expect(freeTypeForSplit(null)).toBeNull()
    expect(awayWorkoutHref('mystery')).toBe('/workout?from=away')
    expect(awayWorkoutHref('pull')).toBe('/workout?type=back&from=away')
  })

  it('记录页参数只认合法 key，返回存库原值', () => {
    expect(freeTypeValueFromParam('back')).toBe('背')
    expect(freeTypeValueFromParam('legs')).toBe('腿')
    expect(freeTypeValueFromParam('背')).toBeNull()
    expect(freeTypeValueFromParam('<script>')).toBeNull()
    expect(freeTypeValueFromParam(null)).toBeNull()
  })
})

describe('只影响当天', () => {
  it('点过的那天为真，第二天自动失效', () => {
    const storage = memoryStorage()
    expect(isAwayOn(storage, '2026-12-23')).toBe(false)
    markAway(storage, '2026-12-23')
    expect(isAwayOn(storage, '2026-12-23')).toBe(true)
    expect(isAwayOn(storage, '2026-12-24')).toBe(false)
    expect(storage.map.get(AWAY_FROM_GYM_STORAGE_KEY)).toBe('2026-12-23')
  })

  it('「还是去健身房了」撤销', () => {
    const storage = memoryStorage()
    markAway(storage, '2026-12-23')
    clearAway(storage)
    expect(isAwayOn(storage, '2026-12-23')).toBe(false)
  })

  it('存储不可用时不抛错', () => {
    const broken = {
      getItem: () => { throw new Error('denied') },
      setItem: () => { throw new Error('denied') },
      removeItem: () => { throw new Error('denied') },
    }
    expect(isAwayOn(broken, '2026-12-23')).toBe(false)
    expect(() => markAway(broken, '2026-12-23')).not.toThrow()
    expect(() => clearAway(broken)).not.toThrow()
    expect(isAwayOn(null, '2026-12-23')).toBe(false)
  })
})

describe('不写库、不动方法进度', () => {
  const lib = readFileSync(join(process.cwd(), 'lib/workout/away-from-gym.ts'), 'utf8')
  const today = readFileSync(join(process.cwd(), 'app/training/today/page.tsx'), 'utf8')

  it('模块里没有数据库或接口调用', () => {
    expect(lib).not.toMatch(/supabase|fetch\(/)
  })

  it('今日训练页的新按钮都在开关后面，且不调用跳过 / 开始接口', () => {
    expect(today).toContain('isAwayFromGymEnabled()')
    const goAway = today.slice(today.indexOf('function goAway'), today.indexOf('function backToGym'))
    expect(goAway).not.toMatch(/fetch\(|\/api\//)
    expect(today).toMatch(/awayEnabled && !recovery && !workoutActual/)
  })
})
