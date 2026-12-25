import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ assignment: string }> }

export async function POST(request: NextRequest, { params }: Params) {
  const { assignment } = await params
  const body = await request.json().catch(() => ({}))
  return proxyAuthed(BACKEND.TRAINING.ASSIGNMENT_REFLECTIONS(assignment), { method: "POST", body })
}
