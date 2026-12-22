import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'

const ROOT = join(__dirname, '../..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')

// Chinese section titles look like title="一、…"; the English ones like title: '1. …'.
const zhSections = (source: string) => source.match(/title="[一二三四五六七八九十]+、/g)?.length ?? 0
const enSections = (source: string) => source.match(/title: '\d+\. /g)?.length ?? 0

describe('English legal pages', () => {
  for (const name of ['privacy', 'terms']) {
    it(`/en/${name} has the same sections as /${name}`, () => {
      const zh = zhSections(read(`app/${name}/page.tsx`))
      expect(zh).toBeGreaterThan(10)
      expect(enSections(read(`app/en/${name}/page.tsx`))).toBe(zh)
    })

    it(`/en/${name} links the Chinese version and is in the sitemap`, () => {
      expect(read(`app/en/${name}/page.tsx`)).toContain(`zhHref="/${name}"`)
      expect(sitemap().map((entry) => entry.url)).toContainEqual(expect.stringMatching(new RegExp(`/en/${name}$`)))
    })
  }

  it('says the Chinese version applies', () => {
    expect(read('components/site/LegalPage.tsx')).toContain('the Chinese version applies')
  })

  it('the English footer links both pages', () => {
    const layout = read('app/en/layout.tsx')
    expect(layout).toContain('href="/en/privacy"')
    expect(layout).toContain('href="/en/terms"')
  })
})
