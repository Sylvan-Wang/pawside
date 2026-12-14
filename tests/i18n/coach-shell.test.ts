import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { translate } from '@/lib/i18n'
import { dateHeading } from '@/lib/coach-chat/client'

const zh = (k: Parameters<typeof translate>[1]) => translate('zh', k)
const en = (k: Parameters<typeof translate>[1]) => translate('en', k)

// 相册界面（NEXT_PUBLIC_PHOTO_ALBUM，线上表还没建、默认关）里的文字，等相册上线时一起做英文。
const PHOTO_ONLY = [
  '`一次最多 ${MAX_PHOTOS_PER_PICK} 张，先存前 ${MAX_PHOTOS_PER_PICK} 张。`',
  '">取消<',
  '">暂时加载不出<',
  '">没存上 · 重试<',
  '">点了才会把这几张发给 AI 识别<',
]

describe('小爪聊天面板外壳', () => {
  it('中文和改造前页面上的原文逐字一致', () => {
    expect(zh('coach.intro')).toBe('嗨，我是小爪。说一句就能记饮食、运动和体重，也可以问我吃什么。')
    expect(zh('coach.introAlbum')).toBe('照片可以存进你的相册。')
    expect(zh('coach.placeholder')).toBe('说说吃了什么、练了什么…')
    expect(zh('coach.error.generic')).toBe('出了点问题，请稍后再试')
    expect(zh('coach.error.offline')).toBe('网络好像断了')
    expect(zh('coach.error.offlineResend')).toBe('网络好像断了，点消息旁的「重试」再发一次。')
    expect(zh('coach.error.offlineSave')).toBe('网络好像断了，没保存上。请再点一次。')
    expect(zh('coach.quick.today')).toBe('今天情况')
    expect(zh('coach.card.confirm')).toBe('确认保存')
    expect(zh('coach.card.skip')).toBe('不记了')
    expect(zh('coach.sendFailed')).toBe('没发出去 · 重试')
  })

  it('英文模式给英文，并说明小爪暂时用中文回复', () => {
    expect(en('coach.quick.meal')).toBe('Log a meal')
    expect(en('coach.send')).toBe('Send')
    expect(en('coach.intro')).toContain('For now I reply in Chinese')
    expect(en('coach.error.offlineSave')).not.toMatch(/[一-龥]/)
  })

  it('日期标题：中文不变，英文给 Today / Yesterday / 月 日', () => {
    expect(dateHeading('2026-12-14', '2026-12-14')).toBe('今天')
    expect(dateHeading('2026-12-13', '2026-12-14')).toBe('昨天')
    expect(dateHeading('2026-12-01', '2026-12-14')).toBe('12月1日')
    expect(dateHeading('2026-12-14', '2026-12-14', 'en')).toBe('Today')
    expect(dateHeading('2026-12-13', '2026-12-14', 'en')).toBe('Yesterday')
    expect(dateHeading('2026-12-01', '2026-12-14', 'en')).toBe('Dec 1')
  })

  it('快捷按钮发给小爪的句子仍是评测过的中文原句', () => {
    const code = readFileSync('components/coach/CoachPanel.tsx', 'utf8')
    expect(code).toContain("send: '今天吃了什么，练了什么？'")
    expect(code).toContain("send: '今天吃什么好？'")
  })

  it('外壳不再写死中文（照片相册部分仍在开关后、未上线，留待相册上线时处理）', () => {
    const strip = (file: string) => readFileSync(file, 'utf8')
      .split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*'))
      .filter(line => !/fill: '|send: '|photo|Photo|相册|识别这一餐|照片|BADGE|估算|营养待补/.test(line))
      .join('\n')
    for (const file of ['components/coach/CoachPanel.tsx', 'components/coach/ChatCard.tsx', 'components/coach/CoachHost.tsx']) {
      const left = (strip(file).match(/['"`>][^'"`<]*[一-龥][^'"`<]*['"`<]/g) ?? []).filter((s) => !PHOTO_ONLY.includes(s))
      expect(left, file).toEqual([])
    }
  })
})
