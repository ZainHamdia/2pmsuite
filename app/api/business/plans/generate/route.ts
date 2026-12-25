import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.BUSINESS.PLANS_GENERATE, { method: "POST", body })
}
