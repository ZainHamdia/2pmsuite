import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ member: string }> }

export async function POST(request: NextRequest, { params }: Params) {
  const { member } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TEAM.MEMBER_GOALS(member), { method: "POST", body })
}
