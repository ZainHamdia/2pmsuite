import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ goal: string }> }

export async function POST(request: NextRequest, { params }: Params) {
  const { goal } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.LEADERSHIP.GOAL_UPDATES(goal), { method: "POST", body })
}
