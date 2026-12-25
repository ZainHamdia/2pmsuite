"use client"

import { Inbox } from "lucide-react"
import { InquiryCard } from "./InquiryCard"
import type { CoachInquiry } from "@/src/core/types/coaching/inquiry"

interface InquiryListProps {
  inquiries: CoachInquiry[]
}

/** The leader's own inquiries (newest first). */
export function InquiryList({ inquiries }: InquiryListProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold text-foreground">My inquiries</h2>
      {inquiries.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-10 text-center">
          <Inbox className="mb-2 h-6 w-6 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">No inquiries yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Send your coach a message above to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((i) => <InquiryCard key={i.id} inquiry={i} />)}
        </div>
      )}
    </div>
  )
}
