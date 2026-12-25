"use client"

import Link from "next/link"
import { Sparkles, ArrowRight } from "lucide-react"
import type { RecommendedAction } from "@/src/core/viewmodels/dashboard.viewmodel"

interface RecommendedActionCardProps {
  action: RecommendedAction
}

export function RecommendedActionCard({ action }: RecommendedActionCardProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 pm-card-hover">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Sparkles className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Recommended next</p>
          <h2 className="mt-0.5 text-xl font-bold text-foreground">{action.label}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{action.reason}</p>
        </div>
      </div>
      <Link
        href={action.route}
        className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary-foreground pm-gradient pm-button-shadow"
      >
        {action.label} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
