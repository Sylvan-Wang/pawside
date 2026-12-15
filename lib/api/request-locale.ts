import { isEnglishEnabled, resolveLocale, type Locale } from '@/lib/i18n'

/** 浏览器端告诉接口当前界面语言用的请求头。 */
export const LOCALE_HEADER = 'x-pawside-locale'

/**
 * 接口按请求头决定报错用哪种语言。英文开关关着时永远中文；
 * 没带请求头或值看不懂也按中文，所以旧客户端零变化。
 */
export function requestLocale(request: Request, enabled: boolean = isEnglishEnabled()): Locale {
  return resolveLocale(request.headers.get(LOCALE_HEADER), enabled)
}

/** 浏览器端 fetch 时带上的请求头。中文不带，请求和改造前完全一样。 */
export function localeHeaders(locale: Locale): Record<string, string> {
  return locale === 'en' ? { [LOCALE_HEADER]: 'en' } : {}
}
