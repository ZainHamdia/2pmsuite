"use client"

import { History } from "lucide-react"
import type { PlanVersion } from "@/src/core/types/business/plan"

interface PlanVersionsListProps {
  versions: PlanVersion[]
}

/** Version history of the business plan. */
export function PlanVersionsList({ versions }: PlanVersionsListProps) {
  if (versions.length <= 1) return null
  const ordered = [...versions].sort((a, b) => b.version_number - a.version_number)
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-foreground">Version history</h3>
      </div>
      <ul className="mt-3 divide-y divide-border">
        {ordered.map((v) => (
          <li key={v.id} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-medium text-foreground">Version {v.version_number}</span>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="capitalize">{v.generation_source}</span>
              {v.is_active && <span className="rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">Active</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
