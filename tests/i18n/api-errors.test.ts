import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getMessages } from '@/lib/i18n'

// 改造前接口里直接写的中文，逐字照抄。字典里的中文必须和它们一模一样，
// 这样英文开关关着（或中文界面）时，用户看到的报错一个字都不变。
const ORIGINAL_ZH: Record<string, string> = {
  unauthorized: '请先登录',
  invalidRequestFormat: '请求格式无效',
  'today.invalidTimeZone': '用户时区无效',
  'today.invalidSplit': '训练日无效',
  'today.invalidDate': '训练日期无效',
  'today.loadProgressFailed': '暂时无法读取训练进度',
  'today.resumeFailed': '暂时无法恢复当前训练',
  'today.notEnrolled': '尚未启用训练方法',
  'today.loadCycleFailed': '暂时无法读取当前训练周期',
  'today.noActiveCycle': '当前没有进行中的训练周期',
  'today.loadMethodFailed': '暂时无法读取训练方法',
  'today.methodHasNoDays': '当前训练方法没有训练日',
  'today.loadDayFailed': '暂时无法读取训练日',
  'today.prepareDayFailed': '暂时无法准备该训练日',
  'today.noPrescription': '该训练日还没有可执行的处方',
  'today.loadPrescriptionFailed': '暂时无法读取训练要求',
  'methodSwitch.invalidMethod': '训练方法无效',
  'methodSwitch.invalidStartDay': '起始训练日无效',
  'methodSwitch.sessionInProgress': '还有一条进行中的训练，请先完成或退出后再切换。',
  'methodSwitch.methodUnavailable': '这个训练方法暂时不可用。',
  'methodSwitch.onboardingFirst': '请先完成基础设置，再选择训练方法。',
  'methodSwitch.startDayNotInMethod': '这个起始训练日不在所选方法里。',
  'methodSwitch.failed': '暂时无法切换训练方法',
  'methodSwitch.unchanged': '已经是当前的训练方法。',
  'methodSwitch.switched': '已切换训练方法。',
}

function flatten(node: unknown, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') out[path] = value
    else Object.assign(out, flatten(value, path))
  }
  return out
}

const zh = flatten(getMessages('zh').apiErrors)
const en = flatten(getMessages('en').apiErrors)

describe('接口报错字典（今日训练、切换训练方法）', () => {
  it('中文和改造前接口里写的逐字一致，一条不多一条不少', () => {
    expect(zh).toEqual(ORIGINAL_ZH)
  })

  it('英文每一条都有，且没有中文残留', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zh).sort())
    for (const text of Object.values(en)) {
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toMatch(/[一-龥]/)
    }
  })

  it('两个接口里不再直接写中文报错', () => {
    for (const file of ['app/api/training/today/route.ts', 'app/api/method/switch/route.ts']) {
      const source = readFileSync(join(process.cwd(), file), 'utf8')
      const literals = source.match(/apiError\([^)]*'[^']*[一-龥][^']*'/g) ?? []
      expect(literals, file).toEqual([])
      expect(source, file).toMatch(/requestLocale\(request\)/)
    }
  })

  it('两个页面在英文界面下带上语言请求头', () => {
    const today = readFileSync(join(process.cwd(), 'app/training/today/page.tsx'), 'utf8')
    expect(today).toMatch(/fetch\(`\/api\/training\/today\?\$\{query\}`, \{[^}]*localeHeaders\(locale\)/)
    const method = readFileSync(join(process.cwd(), 'app/settings/method/page.tsx'), 'utf8')
    expect(method).toMatch(/\/api\/method\/switch'[\s\S]{0,120}localeHeaders\(locale\)/)
  })
})
