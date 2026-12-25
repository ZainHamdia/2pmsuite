import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function GET() {
  return proxyAuthed(BACKEND.BUSINESS.VISION_BRAND, { method: "GET" })
}
