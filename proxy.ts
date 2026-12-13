import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  applyAuthPersistence,
  AUTH_COOKIE_OPTIONS,
  AUTH_PERSISTENCE_COOKIE,
  AUTH_RENEWED_COOKIE,
  AUTH_RENEWED_MAX_AGE,
  authPersistenceFromCookie,
  isSupabaseAuthCookie,
  isTransientAuthFailure,
} from '@/lib/supabase/auth-persistence'

function redirectWithAuthCookies(url: URL, authResponse: NextResponse) {
  const redirectResponse = NextResponse.redirect(url)
  authResponse.cookies.getAll().forEach(cookie => {
    redirectResponse.cookies.set(cookie)
  })
  return redirectResponse
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  let sessionCookiesWritten = false
  const persistence = authPersistenceFromCookie(
    request.cookies.get(AUTH_PERSISTENCE_COOKIE)?.value,
  )

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          sessionCookiesWritten = true
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(
              name,
              value,
              applyAuthPersistence(options, persistence),
            )
          )
        },
      },
    }
  )

  const hadAuthCookies = request.cookies.getAll().some(cookie => isSupabaseAuthCookie(cookie.name))
  const { data: { user: verifiedUser }, error: authError } = await supabase.auth.getUser()
  // Supabase unreachable for a moment (network, timeout, 5xx) is not a logout. Sending the person
  // to the login page here made them sign in again while their session was still valid.
  const user = verifiedUser ?? (hadAuthCookies && isTransientAuthFailure(authError) ? 'unverified' : null)
  const { pathname } = request.nextUrl

  // Safari caps JavaScript-written cookies at 7 days; re-send the login cookies from the server
  // (uncapped) once a day so a remembered login stays remembered. See AUTH_RENEWED_COOKIE.
  if (
    verifiedUser &&
    persistence === 'persistent' &&
    !sessionCookiesWritten &&
    !request.cookies.has(AUTH_RENEWED_COOKIE)
  ) {
    request.cookies.getAll()
      .filter(cookie => isSupabaseAuthCookie(cookie.name))
      .forEach(cookie => supabaseResponse.cookies.set(cookie.name, cookie.value, AUTH_COOKIE_OPTIONS))
    supabaseResponse.cookies.set(AUTH_RENEWED_COOKIE, '1', {
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      maxAge: AUTH_RENEWED_MAX_AGE,
    })
  }

  const publicPaths = ['/auth', '/privacy', '/terms', '/welcome', '/og']
  // English public pages live under /en (exact segment, so a future /energy route stays private).
  const isEnglishSite = pathname === '/en' || pathname.startsWith('/en/')
  const isPublic = publicPaths.some(p => pathname.startsWith(p)) || isEnglishSite || pathname === '/auth/reset-password'
  const isLocalMethodPreview =
    process.env.PAWSIDE_VISUAL_PREVIEW === '1' &&
    (pathname.startsWith('/training/method') || pathname === '/onboarding')

  // The public site lives at the bare domain: logged-out visitors (and search engines) get the
  // homepage served at "/" itself; the old /welcome address moves there permanently.
  if (pathname === '/welcome') {
    const target = new URL('/', request.url)
    target.search = request.nextUrl.search
    const moved = NextResponse.redirect(target, 308)
    supabaseResponse.cookies.getAll().forEach((cookie) => moved.cookies.set(cookie))
    return moved
  }
  if (!user && pathname === '/') {
    const homepage = NextResponse.rewrite(new URL('/welcome', request.url))
    supabaseResponse.cookies.getAll().forEach((cookie) => homepage.cookies.set(cookie))
    return homepage
  }

  if (!user && !isPublic && !isLocalMethodPreview && !pathname.startsWith('/api')) {
    return redirectWithAuthCookies(new URL('/auth', request.url), supabaseResponse)
  }

  if (user && pathname === '/auth') {
    return redirectWithAuthCookies(new URL('/home', request.url), supabaseResponse)
  }

  return supabaseResponse
}

export const config = {
  // Every API route performs its own authenticated user check. Keeping API
  // requests out of this page redirect proxy removes a duplicate Supabase
  // getUser round trip from every data request. PWA metadata and icons must
  // also remain public so browsers can install Pawside before authentication,
  // and so must the cat stickers, which the public homepage shows too.
  // /.well-known/assetlinks.json proves to Android that the Play Store app
  // (android/) owns this site; Google fetches it without a session.
  matcher: [
    '/((?!api(?:/|$)|_next/static|_next/image|favicon(?:\\.ico|\\.svg)|icon\\.svg|apple-touch-icon(?:-\\d+x\\d+)?\\.png|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|llms\\.txt|[0-9a-f]{32}\\.txt|coach-cat/|icons/|\\.well-known/).*)',
  ],
}
