import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '../..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')

// 官网和英文站的 404 要把访客留在官网：不指向要登录的 /home，并列出指南。
describe('site 404 pages', () => {
  it('English site 404 stays in English and links back to /en', () => {
    const source = read('app/en/not-found.tsx')
    expect(source).toContain('href="/en"')
    expect(source).toContain('EN_GUIDES')
    expect(source).not.toContain('href="/home"')
    // 页面文字里没有中文（注释除外）
    expect(source).not.toMatch(/>[^<{]*[\u4e00-\u9fff][^<]*</)
  })

  it('Chinese site 404 links back to /welcome', () => {
    const source = read('app/welcome/not-found.tsx')
    expect(source).toContain('href="/welcome"')
    expect(source).toContain('GUIDES')
    expect(source).not.toContain('href="/home"')
  })
})
