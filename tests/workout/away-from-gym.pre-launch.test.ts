// 「今天不在健身房」开关前检查清单（#205，周计划 #210 周三任务）。
// 每条边界情况写成一条测试；开关 NEXT_PUBLIC_AWAY_FROM_GYM 打开前这里必须全过。
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  awayWorkoutHref,
  freeTypeForSplit,
  freeTypeValueFromParam,
  isAwayOn,
  markAway,
} from '@/lib/workout/away-from-gym'
import { FREE_WORKOUT_TYPES } from '@/lib/workout/free-workout-types'
import { getMessages } from '@/lib/i18n'

// 12-29 只读查询线上 method_splits 的全部训练日 key（只取 key，不含用户数据）。
// 方法库加了新训练日时，把 key 补进来；没有映射的会在这里挂。
const LIVE_SPLIT_KEYS_2026_12_29 = [
  'back', 'cardio', 'chest', 'comfort_cardio', 'core', 'glute_leg_base', 'glute_leg_extra',
  'legs', 'pull', 'push', 'shoulders', 'upper_base', 'upper_core',
]

const source = (file: string) => readFileSync(join(process.cwd(), file), 'utf8')

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => { map.set(key, value) },
    removeItem: (key: string) => { map.delete(key) },
  }
}

describe('开关前检查：「今天不在健身房」', () => {
  it('1. 线上每个训练日都能预选到合法的自由训练类型（含 cardio）', () => {
    const keys = new Set(FREE_WORKOUT_TYPES.map((option) => option.key))
    for (const split of LIVE_SPLIT_KEYS_2026_12_29) {
      const type = freeTypeForSplit(split)
      expect(type, split).not.toBeNull()
      expect(keys.has(type!), split).toBe(true)
      expect(awayWorkoutHref(split), split).toBe(`/workout?type=${type}&from=away`)
    }
  })

  it('2. 过了午夜自动失效：昨天点的，今天不再收起处方', () => {
    const storage = memoryStorage()
    markAway(storage, '2026-12-28')
    expect(isAwayOn(storage, '2026-12-28')).toBe(true)
    expect(isAwayOn(storage, '2026-12-29')).toBe(false)
  })

  it('3. 有进行中或已完成的训练时，不显示按钮也不收起处方', () => {
    const page = source('app/training/today/page.tsx')
    // 收起卡片、按钮、以及「是否显示处方」三处都要同时排除 recovery 和 workoutActual。
    const guards = page.match(/awayEnabled && (away && )?!recovery && !workoutActual/g) ?? []
    expect(guards.length).toBeGreaterThanOrEqual(3)
  })

  it('4. 记录页：开关关着不读 ?from=away，页面和原来一样', () => {
    const page = source('app/workout/page.tsx')
    expect(page).toMatch(/if \(!isAwayFromGymEnabled\(\)\) return\s*\n\s*const params/)
  })

  it('5. 记录页：乱写的 type 参数不预选；用户已选的类型不会被覆盖', () => {
    expect(freeTypeValueFromParam('chest; drop table')).toBeNull()
    expect(freeTypeValueFromParam('胸')).toBeNull()
    expect(freeTypeValueFromParam('')).toBeNull()
    expect(source('app/workout/page.tsx')).toMatch(/setType\(current => current \|\| preset\)/)
  })

  it('6. 不写库、不调跳过 / 开始 / 完成接口（处方只是收起）', () => {
    const lib = source('lib/workout/away-from-gym.ts')
    expect(lib).not.toMatch(/fetch\(|supabase|\.rpc\(/)
    const page = source('app/training/today/page.tsx')
    const away = page.slice(page.indexOf('function goAway'), page.indexOf('function backToGym') + 200)
    expect(away).not.toMatch(/fetch\(/)
  })

  it('7. 中英文案齐全；英文没有中文残留，也不说成跳过或缺勤', () => {
    const en = getMessages('en')
    const texts = [
      en.today.awayButton, en.today.awayButtonHint, en.today.awayTitle,
      en.today.awayBody, en.today.awayLogNow, en.today.awayShowPlan, en.workoutLog.awayNote,
    ]
    for (const text of texts) {
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toMatch(/[一-龥]/)
    }
    // 「没有跳过、不算缺勤」是说明，不是指责；不出现 owe / debt / failed 这类词。
    for (const text of texts) expect(text).not.toMatch(/\b(owe|debt|failed|missed out)\b/i)
  })

  it('8. 官网仍记为规划中，不对外宣传', () => {
    const features = source('lib/site/features.ts')
    const block = features.slice(features.search(/away|不在健身房/i), features.search(/away|不在健身房/i) + 600)
    expect(block).toMatch(/planned/)
  })
})
