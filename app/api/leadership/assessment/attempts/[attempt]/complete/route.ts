import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ attempt: string }> }

export async function POST(_request: NextRequest, { params }: Params) {
  const { attempt } = await params
  return proxyAuthed(BACKEND.LEADERSHIP.ATTEMPT_COMPLETE(attempt), { method: "POST" })
}
