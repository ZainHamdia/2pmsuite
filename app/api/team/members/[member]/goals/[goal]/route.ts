import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ member: string; goal: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const { member, goal } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TEAM.MEMBER_GOAL(member, goal), { method: "PATCH", body })
}
