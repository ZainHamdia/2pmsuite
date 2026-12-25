import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ attempt: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  const { attempt } = await params
  return proxyAuthed(BACKEND.LEADERSHIP.ATTEMPT(attempt), { method: "GET" })
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { attempt } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.LEADERSHIP.ATTEMPT(attempt), { method: "PATCH", body })
}
