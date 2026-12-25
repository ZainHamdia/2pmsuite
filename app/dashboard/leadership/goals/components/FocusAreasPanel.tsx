"use client"

import Link from "next/link"
import { Target, Plus, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FocusArea } from "@/src/core/types/leadership/leadership"

interface FocusAreasPanelProps {
  focusAreas: FocusArea[]
  /** focus_area_ids that already have a goal (to show "Added"). */
  usedFocusAreaIds: number[]
  isLoading?: boolean
  creatingId?: number | null
  onCreateGoal: (focusArea: FocusArea) => void
}

/** Assessment-derived focus areas that can be turned into goals. */
export function FocusAreasPanel({
  focusAreas,
  usedFocusAreaIds,
  isLoading = false,
  creatingId = null,
  onCreateGoal,
}: FocusAreasPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-1 flex items-center gap-2">
        <Target className="h-5 w-5 text-primary" />
        <h2 className="text-base font-semibold text-foreground">Focus areas from your assessment</h2>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Turn an assessment focus area into a leadership goal.</p>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : focusAreas.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No focus areas yet.{" "}
          <Link href="/dashboard/leadership/assessment" className="font-medium text-primary hover:underline">
            Complete your leadership assessment
          </Link>{" "}
          to generate them.
        </p>
      ) : (
        <ul className="space-y-2">
          {focusAreas.map((fa) => {
            const used = usedFocusAreaIds.includes(fa.id)
            return (
              <li
                key={fa.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/50 p-3"
              >
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{fa.trait?.name ?? "Focus area"}</p>
                  {fa.trait?.description && (
                    <p className="truncate text-sm text-muted-foreground">{fa.trait.description}</p>
                  )}
                </div>
                {used ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm text-success">
                    <Check className="h-4 w-4" /> Added
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 gap-1.5"
                    disabled={creatingId === fa.id}
                    onClick={() => onCreateGoal(fa)}
                  >
                    {creatingId === fa.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Create goal
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
