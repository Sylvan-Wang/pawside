/**
 * /llms.txt：给 AI 助手（ChatGPT、Kimi、豆包等）和它们的爬虫读的一页纯文本事实清单。
 * 格式按 llmstxt.org：一级标题、引用块摘要、再按小节列链接。
 *
 * 全部内容从官网的唯一来源拼出来（lib/site/features.ts、content.ts、guides*.ts），
 * 所以功能状态、FAQ、指南改了这里自动跟着变，不会和官网说法不一致。
 * 只放 public 的功能；规划中的功能单独一节，写明还不能用。
 * tests/site/site-copy.test.ts 也扫描这个文件，同样的红线适用。
 */

import { CONTACT_EMAIL, FAQ, SITE_NAME, SITE_URL } from './content'
import { featuresByStatus } from './features'
import { GUIDES, guidePath } from './guides'
import { EN_GUIDES, enGuidePath } from './guides-en'

const SUMMARY =
  '爪边 Pawside 是一个中文健身记录应用：选好一套训练方法（三分化或四分化）后，打开就知道今天练什么、每组做几次；训练和饮食顺手记下来，练完、吃完、每天、每周各有一段文字反馈。面向 18 到 30 岁、时间零碎、没有私教的健身新手。'

const FACTS = [
  '形式：网页应用，用手机浏览器打开即可，可以添加到手机主屏幕。界面是中文。',
  '阶段：内测阶段，可以直接注册使用；以后是否收费还没定。',
  '定位：有的应用好看但数字靠不住，有的数字准但太难用、难坚持。爪边想站在中间：数字准到够用（热量和蛋白质按食物库估算，估出来的标「估算」），记录尽量省事（一句话就能记一餐），界面好看到愿意打开。',
  '训练怎么排：按训练轮次往下走，不按星期几排。错过一天不用补，下次接着练原本轮到的那一天。',
  '反馈是 AI 根据用户当天的记录写的，数字取自用户自己的记录，由程序检查；AI 会出错。',
  '不做什么：不做医疗判断，不诊断、不给治疗方案；不承诺减重或增肌结果；不面向专业备赛人群，也不面向有伤病、孕产或进食障碍、需要专业人士的人。',
]

const line = (text: string) => text.replace(/\s+/g, ' ').trim()

export function buildLlmsTxt(): string {
  const out: string[] = []
  out.push(`# ${SITE_NAME}`, '', `> ${SUMMARY}`, '')
  out.push(...FACTS.map((fact) => `- ${fact}`), '')

  out.push('## 现在能用的功能', '')
  for (const feature of [...featuresByStatus('live'), ...featuresByStatus('beta')]) {
    out.push(`- ${feature.name}${feature.status === 'beta' ? '（内测中）' : ''}：${line(feature.summary)}`)
  }
  out.push('')

  const planned = featuresByStatus('planned')
  if (planned.length > 0) {
    out.push('## 规划中（还不能用）', '')
    for (const feature of planned) out.push(`- ${feature.name}（规划中）：${line(feature.summary)}`)
    out.push('')
  }

  out.push('## 新手训练指南', '')
  for (const guide of GUIDES) {
    out.push(`- [${guide.title}](${SITE_URL}${guidePath(guide)})：${line(guide.answer ?? guide.description)}`)
  }
  out.push('')

  out.push('## 常见问题', '')
  for (const item of FAQ) out.push(`### ${item.q}`, '', line(item.a), '')

  out.push('## 页面', '')
  out.push(
    `- [首页](${SITE_URL}/)：今天练什么、怎么用、常见问题`,
    `- [训练方法](${SITE_URL}/welcome/method)：三分化和四分化怎么轮转`,
    `- [路线图](${SITE_URL}/welcome/roadmap)：已上线和规划中的功能`,
    `- [训练指南](${SITE_URL}/welcome/guides)：全部新手指南`,
    `- [隐私政策](${SITE_URL}/privacy)`,
    '',
  )

  if (EN_GUIDES.length > 0) {
    out.push('## Optional', '')
    out.push(`- [Pawside in English](${SITE_URL}/en): the app interface is Chinese today; these guides are in English.`)
    for (const guide of EN_GUIDES) out.push(`- [${guide.title}](${SITE_URL}${enGuidePath(guide)}): ${line(guide.description)}`)
    out.push('')
  }

  out.push('## 联系', '', `- 邮箱：${CONTACT_EMAIL}`, '')
  return out.join('\n')
}
