"use client"

import Link from "next/link"
import { CalendarClock, ArrowRight } from "lucide-react"

/** Prompt shown near the end of the cycle to plan the next year / 5-year strategy. */
export function YearEndBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pm-teal/30 bg-pm-teal-muted/30 px-5 py-4">
      <div className="flex items-center gap-3">
        <CalendarClock className="h-5 w-5 text-pm-teal" />
        <div>
          <p className="text-sm font-semibold text-foreground">You&apos;re near the end of your cycle</p>
          <p className="text-sm text-muted-foreground">Review this year&apos;s outcomes and set up your next operating plan.</p>
        </div>
      </div>
      <Link href="/dashboard/business/strategy" className="inline-flex items-center gap-1 text-sm font-medium text-pm-teal hover:underline">
        5-year strategy <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
