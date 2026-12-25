"use client"

import { MessageCircle } from "lucide-react"
import { WidgetCard } from "./WidgetCard"
import type { CoachInquiry } from "@/src/core/types/coaching/inquiry"

export function CoachingWidget({ inquiries }: { inquiries: CoachInquiry[] | null }) {
  const list = inquiries ?? []
  if (list.length === 0) {
    return (
      <WidgetCard icon={MessageCircle} title="Coaching" href="/dashboard/coaching" cta="Ask Angie a question" status={{ label: "None", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">No coaching inquiries yet.</p>
      </WidgetCard>
    )
  }
  const open = list.filter((i) => i.status === "open").length
  const inProgress = list.filter((i) => i.status === "in_progress").length
  return (
    <WidgetCard icon={MessageCircle} title="Coaching" href="/dashboard/coaching" cta="View inquiries" status={{ label: `${list.length}`, tone: "active" }}>
      <div className="flex gap-4 text-sm">
        <span><span className="font-semibold text-foreground">{open}</span> <span className="text-muted-foreground">open</span></span>
        <span><span className="font-semibold text-foreground">{inProgress}</span> <span className="text-muted-foreground">in progress</span></span>
      </div>
    </WidgetCard>
  )
}
