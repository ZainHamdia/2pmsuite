import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function GET(request: NextRequest) {
  // Forward the optional ?type=strength|gap filter to the backend.
  const qs = request.nextUrl.search
  return proxyAuthed(`${BACKEND.TEAM.ATTRIBUTES}${qs}`, { method: "GET" })
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TEAM.ATTRIBUTES, { method: "POST", body })
}
