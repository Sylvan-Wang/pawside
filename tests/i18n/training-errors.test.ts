import { describe, expect, it } from 'vitest'
import { trainingDatabaseError } from '@/lib/api/training-errors'
import { LOCALE_HEADER, localeHeaders, requestLocale } from '@/lib/api/request-locale'

async function message(response: Response) {
  const payload = await response.json()
  return payload.error.message as string
}

const CASES: Array<[{ code?: string; message?: string }, string, number]> = [
  [{ code: '28000' }, '请先登录', 401],
  [{ code: 'P0002' }, '训练记录不存在', 404],
  [{ code: '22023', message: 'Session completion threshold not reached' }, '本次训练还没有达到可以结束的动作数量；已保存的记录都会保留，可以继续做也可以稍后回来', 400],
  [{ code: '22023', message: 'At least one persisted set actual is required' }, '至少完成并保存一组真实训练记录后才能结束本次训练', 400],
  [{ code: '22023', message: 'Duration can only be shortened' }, '训练中只能缩短本次时长，不能增加时长', 400],
  [{ code: '22023', message: 'Duration adaptation requires a snapshotted canonical session' }, '这条历史或补充训练不支持修改时长，已保存记录不会受到影响', 400],
  [{ code: '22023', message: 'Every prescribed exercise must be done' }, '还有动作未完成；已保存记录会保留，可稍后回来继续训练', 400],
  [{ code: '22023', message: 'At least one completed set' }, '至少完成并保存一组后才能结束训练', 400],
  [{ code: '22023', message: 'something else' }, '训练记录参数无效', 400],
  [{ code: '55000' }, '当前训练状态不允许此操作', 409],
  [{ code: 'XX000' }, '暂时无法保存训练，请稍后重试', 500],
]

describe('训练接口报错', () => {
  it('不传语言时，中文和改造前逐字一致，状态码不变', async () => {
    for (const [error, text, status] of CASES) {
      const response = trainingDatabaseError(error)
      expect(response.status).toBe(status)
      expect(await message(response)).toBe(text)
    }
  })

  it('英文请求每一条都是英文，没有中文残留，状态码不变', async () => {
    for (const [error, , status] of CASES) {
      const response = trainingDatabaseError(error, 'en')
      expect(response.status).toBe(status)
      const text = await message(response)
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toMatch(/[一-龥]/)
    }
  })

  it('完成门槛的英文也不写成「欠着没做完」', async () => {
    const text = await message(trainingDatabaseError({ code: '22023', message: 'Session completion threshold not reached' }, 'en'))
    expect(text).not.toMatch(/owe|debt|must finish/i)
  })
})

describe('请求语言', () => {
  const withHeader = (value?: string) =>
    new Request('http://localhost/api/x', value ? { headers: { [LOCALE_HEADER]: value } } : undefined)

  it('开关关着：带了英文请求头也是中文', () => {
    expect(requestLocale(withHeader('en'), false)).toBe('zh')
  })

  it('开关开着：只认 en，其余一律中文', () => {
    expect(requestLocale(withHeader('en'), true)).toBe('en')
    expect(requestLocale(withHeader('fr'), true)).toBe('zh')
    expect(requestLocale(withHeader(), true)).toBe('zh')
  })

  it('中文界面不加请求头，请求和改造前一样', () => {
    expect(localeHeaders('zh')).toEqual({})
    expect(localeHeaders('en')).toEqual({ [LOCALE_HEADER]: 'en' })
  })
})
