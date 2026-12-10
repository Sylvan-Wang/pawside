import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '../..')

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? files(path) : [path]
  })
}

const SITE_FILES = [
  ...files(join(ROOT, 'app/welcome')),
  ...files(join(ROOT, 'app/en')),
  ...files(join(ROOT, 'components/site')),
  join(ROOT, 'lib/site/content.ts'),
  join(ROOT, 'lib/site/guides.ts'),
  join(ROOT, 'lib/site/guides-en.ts'),
  join(ROOT, 'lib/site/llms.ts'),
  join(ROOT, 'app/privacy/page.tsx'),
  join(ROOT, 'app/terms/page.tsx'),
].filter((path) => /\.(tsx?|css)$/.test(path))

/**
 * Claims the public site must not make today, each with the reason. If one of these
 * becomes true, change the product, update lib/site/features.ts, and only then edit
 * this list.
 */
const FORBIDDEN: [RegExp, string][] = [
  [/邀请码/, '注册是开放的，没有邀请码机制'],
  [/断签/, '首页有连续打卡，不能写成不记录'],
  [/推送/, '产品没有任何推送功能'],
  [/固定模板/, '反馈文字由 AI 生成，不是固定模板'],
  [/不连任何硬件/, '以后会接设备'],
  [/Oura/i, '官网不提 Oura（协议限制，也避免暗示合作）'],
  [/保证(增肌|减脂|减重|见效)/, '不承诺结果'],
  [/(瘦|减)\s*\d+\s*(斤|公斤|kg)/i, '不承诺结果'],
  [/治愈|治疗效果|帮你(治疗|诊断)|(可以|能)(治疗|诊断)/, '不做医疗声明（免责声明里的“不做诊断”是允许的）'],
  [/自学健身/, '定位不是教程：解决的是“下次打开知道从哪继续”，不是教你学'],
  [/收掉|等你回来/, '不拟人、不鸡汤：写产品机制，不写情绪'],
  [/订阅制|token|代币/i, '商业模式还没定，不对外承诺（免费额度只能以带「规划中」的方式出现）'],
  [/还不能用。样子是概念示意|没有角标的|每一项都标着状态|角标写着/, '内部说明性文字，不对访客解释页面机制'],
  // English pages (/en): the same promises, in English.
  [/guarantee|lose \d+\s*(lb|lbs|pounds|kg)|cures?\b|diagnos(e|is)\b/i, 'No promised results, no medical claims (English)'],
  [/push notification|reminders? (to|that)|streak bonus/i, 'No notifications in the product (English)'],
  [/\b\d[\d,]*\+? (users|members|lifters)\b|5[- ]star|rated \d/i, 'No real numbers yet (English)'],
  [/(start|sign up|join) (now|today|for free) in English|available in English/i, 'The app is Chinese only today (English)'],
  [/用户数|已有\s*\d+\s*(位|名|个)?用户|好评|评分/, '没有真实数据，不写'],
]

describe('public site copy', () => {
  for (const [pattern, why] of FORBIDDEN) {
    it(`never says ${pattern} (${why})`, () => {
      // The legal pages must name Oura (the integration is disclosed there); marketing must not.
      const scope = pattern.source === 'Oura' ? SITE_FILES.filter((path) => !/(privacy|terms)\/page\.tsx$/.test(path)) : SITE_FILES
      const hits = scope.filter((path) => pattern.test(readFileSync(path, 'utf8')))
      expect(hits.map((path) => path.replace(ROOT, ''))).toEqual([])
    })
  }

  it('uses only the product contact email', () => {
    for (const path of SITE_FILES) {
      const emails = readFileSync(path, 'utf8').match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []
      for (const email of emails.filter((address) => !address.endsWith('@example.com'))) expect(email).toBe('refrigerium@qq.com') // example.com = input placeholder
    }
  })

  it('has exactly one h1 per page', () => {
    for (const page of ['app/welcome/page.tsx', 'app/welcome/method/page.tsx', 'app/welcome/roadmap/page.tsx', 'app/welcome/guides/page.tsx', 'app/welcome/guides/[slug]/page.tsx', 'app/en/page.tsx', 'app/en/guides/[slug]/page.tsx']) {
      const source = readFileSync(join(ROOT, page), 'utf8')
      expect(source.match(/<h1[\s>]/g)?.length).toBe(1)
    }
  })

  it('renders planned features only through the registry (so they always carry a badge)', () => {
    const home = readFileSync(join(ROOT, 'app/welcome/page.tsx'), 'utf8')
    expect(home).toMatch(/featureById\('food-photo'\)/)
    expect(home).toMatch(/<StatusBadge status=\{feature\.status\} \/>/)
  })
})
