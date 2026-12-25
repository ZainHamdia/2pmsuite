import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ partner: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const { partner } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.LEADER.PARTNER(partner), { method: "PATCH", body })
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { partner } = await params
  return proxyAuthed(BACKEND.LEADER.PARTNER(partner), { method: "DELETE" })
}
