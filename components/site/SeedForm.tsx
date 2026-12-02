'use client'

import { useState } from 'react'
import { CONTACT_EMAIL } from '@/lib/site/content'

type Status = 'idle' | 'sending' | 'done' | 'error'

const TEXT = {
  zh: {
    fallbackError: '暂时无法提交', offline: '网络好像断了，请稍后再试',
    doneTitle: '收到了。', doneBody: '有新的内测安排和福利，我们会发邮件告诉你。这一步不会自动发确认邮件。',
    name: '怎么称呼你（选填）', email: '邮箱', trap: '网站', sending: '提交中…', submit: '加入种子用户',
    finePre: '只用来联系内测和福利相关的事，不发广告。提交即表示你同意我们用这个邮箱联系你，详见', privacy: '隐私政策', finePost: '。',
    errorPre: '。也可以直接发邮件到 ', errorPost: '。',
  },
  en: {
    fallbackError: "Couldn't save that right now", offline: 'Looks like you are offline. Please try again',
    doneTitle: 'Got it.', doneBody: "We'll email you when the English version is ready. No confirmation email is sent for this step.",
    name: 'Your name (optional)', email: 'Email', trap: 'Website', sending: 'Sending…', submit: 'Tell me when English is ready',
    finePre: "We'll only use it to tell you about the English version. No ads. See our ", privacy: 'privacy policy (in Chinese)', finePost: '.',
    errorPre: '. You can also email ', errorPost: '.',
  },
}

/**
 * One step: an optional name and an email. No account, no confirmation email.
 * `locale="en"` is the /en waitlist: English copy, stored with source "en".
 */
export default function SeedForm({ locale = 'zh' }: { locale?: 'zh' | 'en' }) {
  const t = TEXT[locale]
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = new FormData(event.currentTarget)
    setStatus('sending')
    setMessage('')
    try {
      const response = await fetch('/api/seed-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          website: String(form.get('website') ?? ''),
          ...(locale === 'en' ? { source: 'en' } : {}),
        }),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        setStatus('error')
        // The API answers in Chinese; the English form shows its own message.
        setMessage(locale === 'en' ? t.fallbackError : payload?.error?.message ?? t.fallbackError)
        return
      }
      setStatus('done')
    } catch {
      setStatus('error')
      setMessage(t.offline)
    }
  }

  if (status === 'done') {
    return (
      <div className="seed__done" role="status">
        <p className="seed__done-title">{t.doneTitle}</p>
        <p>{t.doneBody}</p>
      </div>
    )
  }

  return (
    <form className="seed__form" onSubmit={submit} noValidate={false}>
      <label className="seed__label" htmlFor="seed-name">{t.name}</label>
      <input id="seed-name" name="name" type="text" maxLength={40} autoComplete="name" className="seed__input" />
      <label className="seed__label" htmlFor="seed-email">{t.email}</label>
      <input id="seed-email" name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" className="seed__input" placeholder="you@example.com" />
      {/* honeypot: people never see or fill this */}
      <div aria-hidden="true" className="seed__trap">
        <label>{t.trap}<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button type="submit" className="btn btn--ink seed__btn" disabled={status === 'sending'}>
        {status === 'sending' ? t.sending : t.submit}
      </button>
      <p className="seed__fine">
        {t.finePre}<a href="/privacy" hrefLang="zh-CN">{t.privacy}</a>{t.finePost}
      </p>
      {status === 'error' && (
        <p className="seed__error" role="alert">
          {message}{t.errorPre}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{t.errorPost}
        </p>
      )}
    </form>
  )
}
