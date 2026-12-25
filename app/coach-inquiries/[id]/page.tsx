"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { LOCAL } from "@/src/lib/api-config"
import { InquiryDetail, InquiryPlaceholder } from "./components"
import type { CoachInquiry } from "@/src/core/types/coaching/inquiry"

// Email-link route. If a leader session resolves the id from their inquiry list, show it; otherwise
// a generic placeholder. Uses a raw fetch (not the api-client) so a 401 here never triggers the
// global onUnauthorized → /login redirect for logged-out visitors.
export default function CoachInquiryPage() {
  const params = useParams()
  const id = Number(params.id)
  const [loading, setLoading] = useState(true)
  const [inquiry, setInquiry] = useState<CoachInquiry | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(LOCAL.COACHING.INQUIRIES, { headers: { Accept: "application/json" }, credentials: "same-origin" })
        const data = await res.json().catch(() => ({}))
        const list: CoachInquiry[] = res.ok && data?.success && data?.data?.inquiries ? data.data.inquiries : []
        if (active) setInquiry(list.find((i) => i.id === id) ?? null)
      } catch {
        if (active) setInquiry(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [id])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-10 dark:bg-background">
      <div className="w-full max-w-lg">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : inquiry ? (
          <InquiryDetail inquiry={inquiry} />
        ) : (
          <InquiryPlaceholder />
        )}
      </div>
    </div>
  )
}
