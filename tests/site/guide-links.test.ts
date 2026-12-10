import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GUIDES } from '@/lib/site/guides'
import { GUIDE_RELATED, relatedSlugs } from '@/lib/site/guide-links'

const SLUGS = GUIDES.map((g) => g.slug)

describe('训练指南内链：每篇至少链 2 篇相关指南', () => {
  it('每篇已上线指南都有至少 2 篇相关文章，指向存在的指南、不指向自己、不重复', () => {
    for (const slug of SLUGS) {
      const list = GUIDE_RELATED[slug]
      expect(list, `${slug} 没有相关阅读`).toBeDefined()
      expect(new Set(list).size, slug).toBe(list.length)
      expect(list, slug).not.toContain(slug)
      expect(relatedSlugs(slug, SLUGS).length, `${slug} 的相关文章少于 2 篇已上线的`).toBeGreaterThanOrEqual(2)
    }
  })

  it('相关文章只写 slug 格式，未上线的 slug 不会被渲染', () => {
    for (const [slug, list] of Object.entries(GUIDE_RELATED)) {
      for (const s of [slug, ...list]) expect(s).toMatch(/^[a-z0-9-]+$/)
    }
    expect(relatedSlugs('how-to-choose-weight', ['set-types-explained'])).toEqual(['set-types-explained'])
  })

  it('每篇指南至少被 2 篇别的指南链到（没有孤岛）', () => {
    for (const slug of SLUGS) {
      const inbound = SLUGS.filter((other) => other !== slug && relatedSlugs(other, SLUGS).includes(slug))
      expect(inbound.length, `${slug} 只被 ${inbound.length} 篇链到`).toBeGreaterThanOrEqual(2)
    }
  })

  it('文章页在正文里渲染相关阅读', () => {
    const page = readFileSync('app/welcome/guides/[slug]/page.tsx', 'utf8')
    expect(page).toContain('relatedSlugs(guide.slug')
    expect(page).toContain('相关阅读')
  })
})
