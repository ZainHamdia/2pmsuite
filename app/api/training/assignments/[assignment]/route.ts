import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ assignment: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const { assignment } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TRAINING.ASSIGNMENT(assignment), { method: "PATCH", body })
}
