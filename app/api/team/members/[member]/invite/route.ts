import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ member: string }> }

export async function POST(_request: NextRequest, { params }: Params) {
  const { member } = await params
  return proxyAuthed(BACKEND.TEAM.MEMBER_INVITE(member), { method: "POST", body: {} })
}
