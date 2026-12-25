import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ member: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  const { member } = await params
  return proxyAuthed(BACKEND.TEAM.MEMBER(member), { method: "GET" })
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { member } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TEAM.MEMBER(member), { method: "PATCH", body })
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { member } = await params
  return proxyAuthed(BACKEND.TEAM.MEMBER(member), { method: "DELETE" })
}
