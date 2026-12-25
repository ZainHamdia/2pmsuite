import { NextRequest, NextResponse } from "next/server"
import serverFetch from "@/src/lib/server-fetch"
import { API_CONFIG, BACKEND } from "@/src/lib/api-config"

/** PUBLIC coaching inquiry — no auth (no Bearer header). Mirrors the auth/register proxy. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const resp = await serverFetch(`${API_CONFIG.BASE_URL}${BACKEND.COACHING.PUBLIC_INQUIRIES}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    })
    const data = await resp.json().catch(() => ({}))
    return NextResponse.json(data, { status: resp.status })
  } catch (error) {
    console.error("public coach-inquiries route error:", error)
    return NextResponse.json(
      { success: false, message: "Unable to reach the service. Please try again." },
      { status: 502 },
    )
  }
}
