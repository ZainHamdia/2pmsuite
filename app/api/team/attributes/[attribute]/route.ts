import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

type Params = { params: Promise<{ attribute: string }> }

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { attribute } = await params
  return proxyAuthed(BACKEND.TEAM.ATTRIBUTE(attribute), { method: "DELETE" })
}
