import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * 2PM Suite - Route guard.
 *
 * Protected prefixes require an `auth_token` cookie (set by the BFF auth routes);
 * unauthenticated visitors are redirected to /login (with a ?redirect back).
 * Everything else (landing, login, signup, password reset) is public and always
 * reachable — auth pages are NOT auto-redirected for logged-in users, because the
 * cookie presence check can't distinguish a valid token from a stale/foreign one
 * (localhost is shared across projects). Session validity is enforced client-side
 * by AuthProvider via GET /api/auth/me.
 *
 * NOTE: middleware does NOT run for the static export build (DEPLOYMENT_TARGET=siteground),
 * which is incompatible with the BFF/httpOnly-cookie auth model — use the standalone build.
 */

const PROTECTED_PREFIXES = ['/dashboard', '/onboarding']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
  if (!isProtected) {
    return NextResponse.next()
  }

  const token = request.cookies.get('auth_token')?.value
  if (token) {
    // Leader-only web app. A team_member (mobile-app scope) is kept out of /dashboard
    // and /onboarding; block only when the role is explicitly team_member so existing
    // leader / missing-role sessions are unaffected.
    const role = request.cookies.get('user_role')?.value
    if (role === 'team_member') {
      return NextResponse.redirect(new URL('/continue-in-app', request.url))
    }
    return NextResponse.next()
  }

  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('redirect', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: [
    // Match all request paths except static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
}
