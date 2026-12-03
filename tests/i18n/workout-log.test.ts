import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate, type MessageKey } from '@/lib/i18n'
import { CARDIO_KINDS } from '@/lib/cardio'
import { FREE_WORKOUT_TYPES, CARDIO_TYPE_VALUE } from '@/lib/workout/free-workout-types'

const zh = (k: MessageKey, p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: MessageKey, p?: Record<string, string | number>) => translate('en', k, p)

describe('自由训练记录页的中文', () => {
  it('字典里的中文和改造前页面上的原文一致', () => {
    expect(zh('workoutLog.titleNew')).toBe('记录自由训练')
    expect(zh('workoutLog.titleEdit')).toBe('编辑训练')
    expect(zh('workoutLog.duration')).toBe('训练时长（分钟）')
    expect(zh('workoutLog.noExercisesNew')).toBe('暂无动作，可选择添加')
    expect(zh('workoutLog.exerciseN', { n: 2 })).toBe('动作 2')
    expect(zh('workoutLog.weightWithUnit', { unit: 'kg' })).toBe('重量(kg)')
    expect(zh('workoutLog.cardio.itemN', { n: 1 })).toBe('第 1 项')
    expect(zh('workoutLog.cardio.paceInput')).toBe('配速（每公里，如 6:00；填了距离和配速可以不填时间）')
  })

  it('训练类型按钮的中文名就是存进数据库的原值（历史和周报照旧读得懂）', () => {
    expect(FREE_WORKOUT_TYPES.map(x => x.value)).toEqual(['胸', '背', '腿', '肩', '手臂', '有氧', '拉伸', '其他'])
    for (const x of FREE_WORKOUT_TYPES) expect(zh(`workoutLog.types.${x.key}`)).toBe(x.value)
    expect(CARDIO_TYPE_VALUE).toBe('有氧')
  })

  it('有氧种类的中文名和 lib/cardio 的存储名一致', () => {
    for (const k of CARDIO_KINDS) expect(zh(`workoutLog.cardio.kinds.${k.id}` as MessageKey)).toBe(k.label)
  })

  it('英文模式给英文', () => {
    expect(en('workoutLog.titleNew')).toBe('Log a free workout')
    expect(en('workoutLog.types.cardio')).toBe('Cardio')
    expect(en('workoutLog.cardio.kinds.jump_rope')).toBe('Jump rope')
    for (const k of CARDIO_KINDS) expect(en(`workoutLog.cardio.kinds.${k.id}` as MessageKey)).not.toMatch(/[一-龥]/)
  })

  it('两个页面和有氧组件不再写死中文', () => {
    for (const p of ['app/workout/page.tsx', 'app/workout/[id]/edit/page.tsx', 'components/CardioEntries.tsx']) {
      const code = readFileSync(p, 'utf8')
        .split('\n')
        .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.includes('{/*'))
        .join('\n')
      expect(code.match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g), p).toBeNull()
    }
  })
})
