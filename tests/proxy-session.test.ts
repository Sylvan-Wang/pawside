import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { AUTH_RENEWED_COOKIE, isTransientAuthFailure } from '../lib/supabase/auth-persistence'

// Keeping people signed in (2026-12-02): an iPhone login used to be lost after Safari's 7-day cap
// on JavaScript-written cookies, and a moment of Supabase being unreachable sent people to /auth.

const REF = 'abcdefghijklmnopqrst'
const AUTH_COOKIE = `sb-${REF}-auth-token`
const now = Math.floor(Date.now() / 1000)

function b64url(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}
function jwt(exp: number) {
  return `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({ sub: 'u1', exp, aud: 'authenticated', role: 'authenticated' })}.sig`
}
function sessionCookie(exp: number) {
  const session = { access_token: jwt(exp), refresh_token: 'r1', expires_in: 3600, expires_at: exp, token_type: 'bearer', user: { id: 'u1' } }
  return `base64-${Buffer.from(JSON.stringify(session)).toString('base64url')}`
}
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}
function request(path: string, cookies: Record<string, string>) {
  const cookie = Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join('; ')
  return new NextRequest(`https://paw-side.com${path}`, { headers: { cookie } })
}
function setCookie(response: Response, name: string) {
  return response.headers.getSetCookie().find(c => c.startsWith(`${name}=`))
}

describe('proxy keeps a remembered login', () => {
  beforeAll(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = `https://${REF}.supabase.co`
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon'
  })
  afterEach(() => vi.unstubAllGlobals())

  it('re-sends the login cookie from the server once a day, with a long lifetime', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ id: 'u1', aud: 'authenticated' })))
    const { proxy } = await import('../proxy')

    const first = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now + 1800) }))
    expect(first.status).toBe(200)
    const renewed = setCookie(first, AUTH_COOKIE)
    expect(renewed).toMatch(/Max-Age=34560000/)
    expect(renewed).not.toMatch(/HttpOnly/i)
    expect(setCookie(first, AUTH_RENEWED_COOKIE)).toMatch(/Max-Age=86400/)

    const sameDay = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now + 1800), [AUTH_RENEWED_COOKIE]: '1' }))
    expect(setCookie(sameDay, AUTH_COOKIE)).toBeUndefined()
  })

  it('does not lengthen a "don\'t remember me" login', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ id: 'u1', aud: 'authenticated' })))
    const { proxy } = await import('../proxy')
    const response = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now + 1800), 'pawside-auth-persistence': 'session' }))
    expect(setCookie(response, AUTH_COOKIE)).toBeUndefined()
  })

  it('refreshes an expired token and keeps the person on the page', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      calls.push(String(url))
      if (String(url).includes('grant_type=refresh_token')) {
        return json({ access_token: jwt(now + 3600), refresh_token: 'r2', expires_in: 3600, expires_at: now + 3600, token_type: 'bearer', user: { id: 'u1', aud: 'authenticated' } })
      }
      return json({ id: 'u1', aud: 'authenticated' })
    }))
    const { proxy } = await import('../proxy')
    const response = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now - 100) }))
    expect(response.status).toBe(200)
    expect(calls.some(u => u.includes('grant_type=refresh_token'))).toBe(true)
    expect(setCookie(response, AUTH_COOKIE)).toMatch(/Max-Age=34560000/)
  })

  it('does not send a signed-in person to the login page when Supabase is briefly unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ message: 'upstream timeout' }, 503)))
    const { proxy } = await import('../proxy')
    const response = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now + 1800) }))
    expect(response.headers.get('location')).toBeNull()
  })

  it('still sends a revoked session to the login page', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ code: 'session_not_found', message: 'Session not found' }, 403)))
    const { proxy } = await import('../proxy')
    const response = await proxy(request('/home', { [AUTH_COOKIE]: sessionCookie(now + 1800) }))
    expect(response.headers.get('location')).toBe('https://paw-side.com/auth')
  })

  it('sends people without any login cookie to the login page', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ message: 'down' }, 503)))
    const { proxy } = await import('../proxy')
    const response = await proxy(request('/home', {}))
    expect(response.headers.get('location')).toBe('https://paw-side.com/auth')
  })
})

describe('isTransientAuthFailure', () => {
  it('treats network errors and 5xx as transient, auth errors as real', () => {
    expect(isTransientAuthFailure({ name: 'AuthRetryableFetchError', status: 0 })).toBe(true)
    expect(isTransientAuthFailure({ name: 'AuthApiError', status: 503 })).toBe(true)
    expect(isTransientAuthFailure({ name: 'AuthApiError', status: 403 })).toBe(false)
    expect(isTransientAuthFailure({ name: 'AuthSessionMissingError', status: 400 })).toBe(false)
    expect(isTransientAuthFailure(null)).toBe(false)
  })
})
