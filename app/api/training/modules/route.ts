import { NextRequest } from "next/server"
import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function GET(request: NextRequest) {
  // Forward category / audience_type query params to the backend.
  const qs = request.nextUrl.search
  return proxyAuthed(`${BACKEND.TRAINING.MODULES}${qs}`, { method: "GET" })
}
