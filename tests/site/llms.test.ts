import { describe, expect, it } from 'vitest'
import { buildLlmsTxt } from '@/lib/site/llms'
import { FAQ } from '@/lib/site/content'
import { publicFeatures, SITE_FEATURES } from '@/lib/site/features'
import { GUIDES, guidePath } from '@/lib/site/guides'
import robots from '@/app/robots'

describe('/llms.txt', () => {
  const text = buildLlmsTxt()

  it('follows the llmstxt.org shape: one H1, then a blockquote summary', () => {
    const lines = text.split('\n')
    expect(lines[0]).toBe('# 爪边 Pawside')
    expect(lines[2]).toMatch(/^> /)
    expect(lines.filter((line) => line.startsWith('# '))).toHaveLength(1)
  })

  it('lists every public feature with its real status, and nothing held back', () => {
    for (const feature of publicFeatures()) {
      expect(text).toContain(feature.name)
      if (feature.status === 'planned') expect(text).toContain(`${feature.name}（规划中）`)
    }
    for (const feature of SITE_FEATURES.filter((item) => !item.public)) expect(text).not.toContain(feature.name)
    expect(text).not.toMatch(/Oura/i)
  })

  it('carries every FAQ question and every guide link', () => {
    for (const item of FAQ) expect(text).toContain(`### ${item.q}`)
    for (const guide of GUIDES) expect(text).toContain(`https://paw-side.com${guidePath(guide)}`)
  })

  it('is open to crawlers in robots.txt', () => {
    const rules = robots().rules
    const list = Array.isArray(rules) ? rules : [rules]
    for (const rule of list) {
      const disallow = [rule.disallow ?? []].flat()
      expect(disallow.some((path) => '/llms.txt'.startsWith(path))).toBe(false)
    }
  })
})
