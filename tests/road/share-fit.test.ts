import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import RoadScene from '@/components/road/RoadScene'
import { estimateTextWidth, fitTextLength, ROAD_W, SIGN_MAX_W, signLeft, signWidth } from '@/lib/road/geometry'
import { MILESTONE_FRACTIONS } from '@/lib/road/geometry'
import { translate, type MessageKey } from '@/lib/i18n'

/** 周计划 #171 周四：「我的路」分享图英文和 20 字以上的长名字。 */

const LONG_ZH = '连续十二周每周都练满三次以上的里程碑名字'
const LONG_EN = 'Twelve full weeks in a row of hitting your weekly workout target'

describe('估宽和压字距', () => {
  it('放得下的字原样画（不加 textLength），现有中文画面零变化', () => {
    expect(fitTextLength('第一条记录', 12, signWidth('第一条记录') - 12)).toBeUndefined()
    expect(fitTextLength('First log', 12, signWidth('First log') - 12)).toBeUndefined()
    expect(fitTextLength(translate('zh', 'road.shareHeadline', { days: 365, done: 7 }), 26, ROAD_W - 36)).toBeUndefined()
  })

  it('20 字以上的路牌：牌子不超过画面，字压进牌子里', () => {
    expect([...LONG_ZH].length).toBeGreaterThanOrEqual(20)
    for (const label of [LONG_ZH, LONG_EN]) {
      const w = signWidth(label)
      expect(w).toBeLessThanOrEqual(SIGN_MAX_W)
      for (const x of [20, 180, 340]) {
        const lx = signLeft(x, w)
        expect(lx).toBeGreaterThanOrEqual(4)
        expect(lx + w).toBeLessThanOrEqual(ROAD_W - 4)
      }
      // 放得下就原样画；放不下（牌子已到最宽）就压到牌子内
      const fit = fitTextLength(label, 12, w - 12)
      expect(fit === undefined ? estimateTextWidth(label, 12) : fit).toBeLessThanOrEqual(w - 12)
    }
    expect(fitTextLength(LONG_EN, 12, signWidth(LONG_EN) - 12)).toBe(SIGN_MAX_W - 12)
  })

  it('英文大数字标题（1000 天）估宽超出时压到画面内', () => {
    const headline = translate('en', 'road.shareHeadline', { days: 1000, done: 7 })
    expect(estimateTextWidth(headline, 26)).toBeGreaterThan(ROAD_W - 36)
    expect(fitTextLength(headline, 26, ROAD_W - 36)).toBe(ROAD_W - 36)
  })
})

describe('分享图渲染', () => {
  const render = (labels: string[], share: Record<string, string>) => renderToStaticMarkup(createElement(RoadScene, {
    season: 'winter',
    milestones: labels.map((label, i) => ({ label, status: i < 3 ? 'done' : i === 3 ? 'next' : 'todo' })),
    position: 3,
    catHref: 'data:image/png;base64,',
    startLabel: 'START',
    share: { eyebrow: share.eyebrow, headline: share.headline, sub: share.sub, brand: 'Pawside', url: 'paw-side.com' },
  } as Parameters<typeof RoadScene>[0]))

  it('英文：所有里程碑名字、标题、副标题都完整出现在 SVG 里，长的带 textLength', () => {
    const labels = MILESTONE_FRACTIONS.map((_, i) => i === 5 ? LONG_EN : translate('en', `road.milestones.${['start', 'firstRecord', 'firstWorkout', 'weekTarget', 'days', 'foodDays', 'workoutTotal', 'weeksInRow'][i % 8]}` as MessageKey, { n: 30, weeks: 12 }))
    const svg = render(labels, {
      eyebrow: translate('en', 'road.shareEyebrow'),
      headline: translate('en', 'road.shareHeadline', { days: 1000, done: 7 }),
      sub: translate('en', 'road.shareSub', { name: LONG_EN }),
    })
    for (const l of labels.slice(1)) expect(svg).toContain(l.replace(/&/g, '&amp;'))
    expect(svg).toContain('1000 days')
    expect(svg).toMatch(/textLength="324"[^>]*lengthAdjust="spacingAndGlyphs"|lengthAdjust="spacingAndGlyphs"[^>]*textLength="324"/)
  })

  it('中文常规数据：不出现 textLength（和改动前一致）', () => {
    const labels = MILESTONE_FRACTIONS.map((_, i) => ['出发', '第一条记录', '第一次训练', '一周练满 3 次', '记满 30 天'][i % 5])
    const svg = render(labels, {
      eyebrow: translate('zh', 'road.shareEyebrow'),
      headline: translate('zh', 'road.shareHeadline', { days: 42, done: 4 }),
      sub: translate('zh', 'road.shareSub', { name: '一周练满 3 次' }),
    })
    expect(svg).not.toContain('textLength')
  })
})
