import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ plan: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  const { plan } = await params
  return proxyAuthed(BACKEND.BUSINESS.PLAN(plan), { method: "GET" })
}
