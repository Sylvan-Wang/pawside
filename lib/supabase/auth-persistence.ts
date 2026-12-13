import type { CookieOptions } from '@supabase/ssr'

export const AUTH_PERSISTENCE_COOKIE = 'pawside-auth-persistence'
export const AUTH_PERSISTENCE_MAX_AGE = 400 * 24 * 60 * 60

export type AuthPersistence = 'persistent' | 'session'

export function authPersistenceFromCookie(value?: string): AuthPersistence {
  return value === 'session' ? 'session' : 'persistent'
}

export function applyAuthPersistence(
  options: CookieOptions = {},
  persistence: AuthPersistence,
): CookieOptions {
  if (options.maxAge === 0) return options

  if (persistence === 'session') {
    const sessionOptions = { ...options }
    delete sessionOptions.maxAge
    delete sessionOptions.expires
    return sessionOptions
  }

  return {
    ...options,
    maxAge: options.maxAge ?? AUTH_PERSISTENCE_MAX_AGE,
  }
}

export function isSupabaseAuthCookie(name: string) {
  return /^sb-[a-z0-9]+-auth-token(?:[.][0-9]+)?$/i.test(name)
}

/**
 * Marker cookie: the server re-issued the login cookies within the last day.
 *
 * Safari (iOS and macOS) caps cookies written by page JavaScript at 7 days
 * (ITP). The Supabase browser client rewrites the login cookie from JavaScript
 * every time it refreshes the token, so on an iPhone a login silently expired
 * a week after the last refresh. Cookies sent by the server in a Set-Cookie
 * header are not capped, so the proxy re-sends the login cookies once a day.
 */
export const AUTH_RENEWED_COOKIE = 'pawside-auth-renewed'
export const AUTH_RENEWED_MAX_AGE = 24 * 60 * 60

/** Same defaults @supabase/ssr uses, so the browser client can still read them. */
export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  path: '/',
  sameSite: 'lax',
  httpOnly: false,
  maxAge: AUTH_PERSISTENCE_MAX_AGE,
}

/**
 * True when Supabase could not be reached (network error, timeout, 5xx).
 * That is not a logout: the cookies may still hold a perfectly good session.
 */
export function isTransientAuthFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as { name?: string; status?: number }
  if (e.name === 'AuthRetryableFetchError') return true
  return typeof e.status === 'number' && e.status >= 500
}
