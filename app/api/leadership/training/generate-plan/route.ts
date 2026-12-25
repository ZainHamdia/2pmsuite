import { BACKEND } from "@/src/lib/api-config"
import { proxyAuthed } from "@/src/lib/bff"

export async function POST() {
  return proxyAuthed(BACKEND.LEADERSHIP.TRAINING_GENERATE, { method: "POST", body: {} })
}
