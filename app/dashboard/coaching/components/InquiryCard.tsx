"use client"

import { MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import { inquiryStatusLabel, type CoachInquiry } from "@/src/core/types/coaching/inquiry"

const STATUS_CLASS: Record<string, string> = {
  open: "bg-info/10 text-info",
  in_progress: "bg-warning/15 text-warning",
  resolved: "bg-success/10 text-success",
  archived: "bg-muted text-muted-foreground",
}

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
  } catch {
    return iso.slice(0, 10)
  }
}

/** One of the leader's coaching inquiries + any non-internal admin replies. */
export function InquiryCard({ inquiry }: { inquiry: CoachInquiry }) {
  const replies = inquiry.replies.filter((r) => !r.is_internal)
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm text-foreground">{inquiry.message}</p>
        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLASS[inquiry.status])}>
          {inquiryStatusLabel(inquiry.status)}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{fmtDate(inquiry.created_at)}</p>

      {replies.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          {replies.map((r) => (
            <div key={r.id} className="flex gap-2 rounded-lg bg-primary/5 px-3 py-2">
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm text-foreground">{r.body}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Coach · {fmtDate(r.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
