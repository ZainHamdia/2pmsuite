import { NextResponse } from "next/server"
import serverFetch from "@/src/lib/server-fetch"
import { API_CONFIG, BACKEND } from "@/src/lib/api-config"
import { getAuthToken } from "@/src/lib/server-auth"

export async function GET() {
  const token = await getAuthToken()
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthenticated." }, { status: 401 })
  }

  try {
    const resp = await serverFetch(`${API_CONFIG.BASE_URL}${BACKEND.AUTH.ME}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    })
    const data = await resp.json().catch(() => ({}))
    return NextResponse.json(data, { status: resp.status })
  } catch (error) {
    console.error("auth/me route error:", error)
    return NextResponse.json(
      { success: false, message: "Unable to reach the authentication service. Please try again." },
      { status: 502 },
    )
  }
}
