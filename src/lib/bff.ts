import { NextResponse } from "next/server"
import serverFetch from "./server-fetch"
import { API_CONFIG } from "./api-config"
import { getAuthToken } from "./server-auth"

/**
 * Proxy an authenticated request to the Laravel backend from a Next.js route handler.
 * Reads the httpOnly `auth_token` cookie, injects the Bearer header, and forwards the
 * backend envelope + status unchanged (401/403/404/422 pass through).
 */
export async function proxyAuthed(
  backendPath: string,
  opts: { method: string; body?: unknown },
): Promise<NextResponse> {
  const token = await getAuthToken()
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthenticated." }, { status: 401 })
  }

  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    }
    if (opts.body !== undefined) headers["Content-Type"] = "application/json"

    const resp = await serverFetch(`${API_CONFIG.BASE_URL}${backendPath}`, {
      method: opts.method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
    const data = await resp.json().catch(() => ({}))
    return NextResponse.json(data, { status: resp.status })
  } catch (error) {
    console.error(`BFF proxy error (${opts.method} ${backendPath}):`, error)
    return NextResponse.json(
      { success: false, message: "Unable to reach the service. Please try again." },
      { status: 502 },
    )
  }
}
