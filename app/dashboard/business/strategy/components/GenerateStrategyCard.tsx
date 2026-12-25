"use client"

import Link from "next/link"
import { TrendingUp, AlertCircle } from "lucide-react"

interface GenerateStrategyCardProps {
  /** False when there's no active business plan (precondition for generating). */
  canGenerate: boolean
}

/** Empty state for the 5-year strategy: prompts to create a plan first, or to generate. */
export function GenerateStrategyCard({ canGenerate }: GenerateStrategyCardProps) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border bg-card/50 p-8 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <TrendingUp className="h-8 w-8 text-primary" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">No 5-year strategy yet</h2>
      {canGenerate ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Add your Years 2–3 and 4–5 targets above and generate. Year 1 is locked to your active business plan.
        </p>
      ) : (
        <div className="mx-auto mt-4 flex max-w-md items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-left">
          <AlertCircle className="h-5 w-5 shrink-0 text-warning" />
          <p className="text-sm text-foreground">
            Create an active business plan first — the 5-year strategy anchors Year 1 to it.{" "}
            <Link href="/dashboard/business/planning" className="font-medium text-primary hover:underline">Go to planning</Link>
          </p>
        </div>
      )}
    </div>
  )
}
