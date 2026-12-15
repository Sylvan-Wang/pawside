import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'
import { WORKOUT_GUIDE_ATTRIBUTION_TEXT } from '@/lib/exercise-media'

const zh = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('zh', k, p)
const en = (k: Parameters<typeof translate>[1], p?: Record<string, string | number>) => translate('en', k, p)

/** 去掉注释后，页面里不该再有写死的中文。 */
function hardcodedChinese(path: string) {
  const code = readFileSync(path, 'utf8')
    .split('\n')
    .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*') && !line.trim().startsWith('/**'))
    .join('\n')
  return code.match(/[一-龥]/g)
}

describe('设置 → 数据健康', () => {
  it('中文和改造前页面上的原文逐字一致', () => {
    expect(zh('settingsHealth.title')).toBe('数据健康')
    expect(zh('settingsHealth.notFound')).toBe('页面不存在')
    expect(zh('settingsHealth.severity.critical')).toBe('严重')
    expect(zh('settingsHealth.copied')).toBe('已复制，可以直接发给 AI')
    expect(zh('settingsHealth.empty')).toBe('目前没有未处理的告警。')
    expect(zh('settingsHealth.occurrences', { count: 3, time: '12/15 09:30' })).toBe('出现 3 次 · 最近 12/15 09:30')
    expect(zh('settingsHealth.resolvedAt', { time: '12/15 09:30' })).toBe('（12/15 09:30）')
    expect(zh('settingsHealth.resolvedAt', { time: '' })).toBe('（）')
  })

  it('英文模式给英文，占位符都替换掉', () => {
    expect(en('settingsHealth.title')).toBe('Data health')
    expect(en('settingsHealth.occurrences', { count: 3, time: 'Dec 15' })).toBe('Seen 3 times · last Dec 15')
    expect(en('settingsHealth.severity.warning')).toBe('Warning')
  })

  it('页面不再写死中文', () => {
    expect(hardcodedChinese('app/settings/health/page.tsx')).toBeNull()
  })
})

describe('设置 → 关于', () => {
  it('中文和改造前页面上的原文逐字一致', () => {
    expect(zh('settingsAbout.title')).toBe('关于')
    expect(zh('settingsAbout.version', { version: '1.0.0' })).toBe('版本 1.0.0')
    expect(zh('settingsAbout.methodBody')).toBe('三分化来自「凯圣王 × 谭成义 2026 三分化」。四分化整理自小黑盒作者「铁棍顶着门」的健身入门系列文章（胸、背、腿）和肩部入门文章，其中的腹肌日来自通用公开攻略。')
    expect(zh('settingsAbout.mediaAttribution')).toBe(WORKOUT_GUIDE_ATTRIBUTION_TEXT)
    expect(zh('settingsAbout.aiBody')).toBe('训练反馈、饮食反馈和每日复盘由 AI 生成。')
  })

  it('英文模式写明隐私政策和 AI 反馈暂时是中文，不暗示已有英文', () => {
    expect(en('settingsAbout.version', { version: '1.0.0' })).toBe('Version 1.0.0')
    expect(en('settingsAbout.privacyBody')).toMatch(/in Chinese for now/)
    expect(en('settingsAbout.aiBody')).toMatch(/in Chinese for now/)
    expect(en('settingsAbout.mediaAttribution')).toMatch(/CC BY-SA 4\.0/)
  })

  it('页面和正文组件不再写死中文；版本号不把 package.json 打进浏览器端', () => {
    expect(hardcodedChinese('app/settings/about/about-content.tsx')).toBeNull()
    const content = readFileSync('app/settings/about/about-content.tsx', 'utf8')
    expect(content).not.toContain("from '@/package.json'")
  })
})
