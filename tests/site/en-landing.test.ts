import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'

const page = readFileSync(join(__dirname, '../../app/en/page.tsx'), 'utf8')
// What a visitor reads: drop comments, keep JSX text and string literals.
const visible = page.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')

describe('English landing page (/en)', () => {
  it('says plainly that the app is Chinese today', () => {
    expect(visible).toMatch(/in Chinese today/)
    expect(visible).toMatch(/English version in progress/)
  })

  it('offers a waitlist, not an English sign-up', () => {
    expect(visible).toMatch(/<SeedForm locale="en" \/>/)
    expect(visible).not.toMatch(/href="\/auth/)
  })

  it('does not claim features that are Chinese-only or not built', () => {
    for (const claim of [/AI coach|personal trainer/i, /chat|say it|one sentence/i, /photo|wearable|ring|watch/i, /\bfree\b|\$\d|price/i, /remembers? (what|how much) you lifted/i]) {
      expect(visible, String(claim)).not.toMatch(claim)
    }
  })

  it('uses Chinese only for the link to the Chinese site', () => {
    expect(visible.match(/[一-鿿]+/g)).toEqual(['中文版'])
  })

  it('is in the sitemap', () => {
    expect(sitemap().map((entry) => entry.url)).toContain('https://paw-side.com/en')
  })
})
