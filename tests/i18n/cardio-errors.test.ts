import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { draftsToStored, emptyCardioDraft, formatPace, resolveCardioDraft, type CardioDraft } from '@/lib/cardio'

const draft = (patch: Partial<CardioDraft>): CardioDraft => ({ ...emptyCardioDraft('running'), ...patch })
const err = (r: unknown) => (r as { error: string }).error

describe('有氧校验提示', () => {
  it('不传语言时中文逐字不变', () => {
    expect(err(resolveCardioDraft(draft({ distance: '-1' })))).toBe('距离需要是不小于 0 的数字')
    expect(err(resolveCardioDraft(draft({ minutes: '0' })))).toBe('时间需要大于 0')
    expect(err(resolveCardioDraft(draft({ distance: '5', pace: 'abc' })))).toBe('配速请按 6:00 的格式填写（每公里几分几秒）')
    expect(err(resolveCardioDraft(draft({})))).toBe('请填写跑步的时间')
    expect(err(resolveCardioDraft(draft({ minutes: '1500' })))).toBe('时间不能超过 24 小时')
    expect(err(draftsToStored([]))).toBe('请至少记录一项有氧')
  })

  it('英文模式每条都是英文，类型名也是英文', () => {
    expect(err(resolveCardioDraft(draft({ distance: '-1' }), 'en'))).toBe('Distance must be a number of 0 or more')
    expect(err(resolveCardioDraft(draft({}), 'en'))).toBe('Enter a time for running')
    expect(err(resolveCardioDraft(emptyCardioDraft('jump_rope'), 'en'))).toBe('Enter a time for jump rope')
    expect(err(draftsToStored([draft({ minutes: '1500' })], 'en'))).toBe("Time can't be more than 24 hours")
    expect(err(draftsToStored([], 'en'))).toBe('Log at least one cardio entry')
    for (const r of [
      resolveCardioDraft(draft({ minutes: '0' }), 'en'),
      resolveCardioDraft(draft({ distance: '5', pace: 'abc' }), 'en'),
    ]) expect(err(r)).not.toMatch(/[一-龥]/)
  })

  it('英文模式存进数据库的名字仍是中文（历史、周报、旧数据都按中文认）', () => {
    const stored = draftsToStored([draft({ minutes: '30', distance: '5' })], 'en')
    expect('error' in stored).toBe(false)
    if (!('error' in stored)) expect(stored.exercises[0].name).toBe('跑步')
  })

  it('有氧录入组件把界面语言传给配速和校验', () => {
    const code = readFileSync('components/CardioEntries.tsx', 'utf8')
    expect(code).toMatch(/resolveCardioDraft\(entry, locale\)/)
    expect(code).toMatch(/formatPace\([^)]*, locale\)/)
    expect(formatPace('min_per_km', 1800, 5000, 'en')).toBe(`6'00"/km`)
  })
})
