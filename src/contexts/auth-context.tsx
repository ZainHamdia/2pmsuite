"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/src/core/api-client"
import { authRepository } from "@/src/core/repositories"
import type { User } from "@/src/core/types/auth/auth"

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  /** Re-fetch the current user from GET /api/auth/me. */
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Wraps the authenticated shell. Bootstraps the session via GET /api/auth/me and
 * redirects to /login on 401 (global handler + failed bootstrap).
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res = await authRepository.getMe()
      setUser(res.success && res.data ? res.data.user : null)
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authRepository.logout()
    } catch {
      // best-effort; cookies are cleared server-side regardless
    }
    setUser(null)
    router.replace("/login")
  }, [router])

  // Bootstrap once on mount.
  useEffect(() => {
    refresh()
  }, [refresh])

  // Global 401 → session expired: clear and return to login.
  useEffect(() => {
    apiClient.onUnauthorized(() => {
      setUser(null)
      router.replace("/login")
    })
    return () => apiClient.onUnauthorized(null)
  }, [router])

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user, isLoading, refresh, logout }),
    [user, isLoading, refresh, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
