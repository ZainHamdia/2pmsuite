import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function GET() {
  return proxyAuthed(BACKEND.LEADER.PARTNERS, { method: "GET" })
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.LEADER.PARTNERS, { method: "POST", body })
}
