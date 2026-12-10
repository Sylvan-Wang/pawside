import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'
import { GUIDES, guideBySlug, guidePath } from '@/lib/site/guides'
import { EN_GUIDES, enGuidePath } from '@/lib/site/guides-en'
import { INDEXNOW_KEY, sitemapUrls } from '../../netlify/plugins/indexnow/indexnow.js'

describe('training guides (/welcome/guides)', () => {
  it('have unique slugs and complete metadata', () => {
    expect(new Set(GUIDES.map((guide) => guide.slug)).size).toBe(GUIDES.length)
    for (const guide of GUIDES) {
      expect(guide.slug).toMatch(/^[a-z0-9-]+$/)
      expect(guide.published).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(guide.updated >= guide.published).toBe(true)
      expect(guide.description.length, guide.slug).toBeGreaterThan(40)
      expect(guide.description.length, guide.slug).toBeLessThan(140)
      expect(guide.body.filter((block) => block.type === 'h2').length).toBeGreaterThan(2)
    }
  })

  it('open with a short answer that AI assistants and search snippets can quote', () => {
    for (const guide of GUIDES) {
      expect(guide.answer, guide.slug).toBeTruthy()
      expect(guide.answer!.length, guide.slug).toBeGreaterThan(50)
      expect(guide.answer!.length, guide.slug).toBeLessThan(160)
    }
    const page = readFileSync('app/welcome/guides/[slug]/page.tsx', 'utf8')
    expect(page).toMatch(/abstract: guide\.answer/)
    expect(page).toMatch(/guide__answer/)
  })

  it('end with the medical disclaimer and never name a method author', () => {
    for (const guide of GUIDES) {
      const last = guide.body.at(-1)
      expect(last?.type).toBe('note')
      expect(JSON.stringify(guide)).not.toMatch(/凯圣王|谭成义/)
    }
  })

  it('only use cat illustrations that exist, with a caption', () => {
    for (const guide of GUIDES) {
      for (const block of guide.body) {
        if (block.type !== 'cat') continue
        expect(existsSync(`public/coach-cat/${block.pose}.png`), block.pose).toBe(true)
        expect(block.caption.length, guide.slug).toBeGreaterThan(4)
        expect(block.caption.length, guide.slug).toBeLessThan(40)
      }
    }
  })

  it('are all in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url)
    for (const guide of GUIDES) expect(urls).toContain(`https://paw-side.com${guidePath(guide)}`)
    expect(urls).toContain('https://paw-side.com/welcome/guides')
  })

  it('IndexNow key file is published and matches the plugin', () => {
    const file = `public/${INDEXNOW_KEY}.txt`
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file, 'utf8').trim()).toBe(INDEXNOW_KEY)
    expect(readFileSync('netlify.toml', 'utf8')).toContain('/netlify/plugins/indexnow')
    expect(sitemapUrls('<url><loc>https://paw-side.com/a</loc></url><url><loc>https://evil.example/b</loc></url>')).toEqual(['https://paw-side.com/a'])
  })
})

describe('English training guides (/en/guides)', () => {
  it('rewrite an existing Chinese guide, with complete metadata', () => {
    expect(new Set(EN_GUIDES.map((guide) => guide.slug)).size).toBe(EN_GUIDES.length)
    for (const guide of EN_GUIDES) {
      expect(guide.slug).toMatch(/^[a-z0-9-]+$/)
      expect(guideBySlug(guide.zhSlug), guide.slug).toBeDefined()
      expect(guide.updated >= guide.published).toBe(true)
      expect(guide.description.length, guide.slug).toBeGreaterThan(80)
      expect(guide.description.length, guide.slug).toBeLessThan(200)
      expect(guide.body.filter((block) => block.type === 'h2').length).toBeGreaterThan(2)
      expect(guide.body.at(-1)?.type).toBe('note')
    }
  })

  it('are written in English and say the app is Chinese for now', () => {
    for (const guide of EN_GUIDES) {
      const text = JSON.stringify(guide.body)
      expect(text.match(/[\u4e00-\u9fff]/), guide.slug).toBeNull()
      expect(text, guide.slug).toMatch(/in Chinese today/)
    }
  })

  it('are in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url)
    for (const guide of EN_GUIDES) expect(urls).toContain(`https://paw-side.com${enGuidePath(guide)}`)
  })
})
