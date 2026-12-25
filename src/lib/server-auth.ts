import { cookies } from "next/headers"

/**
 * 2PM Suite — server-side auth cookie helpers (used by `/api/auth/*` route handlers).
 *
 * The Sanctum bearer token lives in an httpOnly `auth_token` cookie (never exposed
 * to client JS). `user_role` is stored for future server/middleware role checks.
 */

const TOKEN_COOKIE = "auth_token"
const ROLE_COOKIE = "user_role"

const baseCookie = {
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
}

export async function setAuthCookies(token: string, role?: string): Promise<void> {
  const store = await cookies()
  store.set(TOKEN_COOKIE, token, { ...baseCookie, httpOnly: true })
  if (role) {
    store.set(ROLE_COOKIE, role, { ...baseCookie, httpOnly: true })
  }
}

export async function clearAuthCookies(): Promise<void> {
  const store = await cookies()
  store.delete(TOKEN_COOKIE)
  store.delete(ROLE_COOKIE)
}

export async function getAuthToken(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(TOKEN_COOKIE)?.value
}
