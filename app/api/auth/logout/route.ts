import { NextResponse } from "next/server"
import serverFetch from "@/src/lib/server-fetch"
import { API_CONFIG, BACKEND } from "@/src/lib/api-config"
import { clearAuthCookies, getAuthToken } from "@/src/lib/server-auth"

export async function POST() {
  const token = await getAuthToken()

  // Best-effort backend token revocation; always clear local cookies after.
  if (token) {
    try {
      await serverFetch(`${API_CONFIG.BASE_URL}${BACKEND.AUTH.LOGOUT}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      })
    } catch (error) {
      console.error("auth/logout route error (ignored):", error)
    }
  }

  await clearAuthCookies()
  return NextResponse.json({ success: true, message: "Logout successful." }, { status: 200 })
}
