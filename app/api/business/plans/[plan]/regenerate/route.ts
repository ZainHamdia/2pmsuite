import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ plan: string }> }

export async function POST(request: NextRequest, { params }: Params) {
  const { plan } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.BUSINESS.PLAN_REGENERATE(plan), { method: "POST", body })
}
