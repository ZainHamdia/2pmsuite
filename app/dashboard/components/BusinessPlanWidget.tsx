"use client"

import { Briefcase } from "lucide-react"
import { WidgetCard } from "./WidgetCard"
import type { BusinessPlan } from "@/src/core/types/business/plan"

export function BusinessPlanWidget({ plan }: { plan: BusinessPlan | null }) {
  if (!plan) {
    return (
      <WidgetCard icon={Briefcase} title="Business Plan" href="/dashboard/business" cta="Create plan" status={{ label: "None", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">Generate a flexible-cycle operating plan organized by quarter.</p>
      </WidgetCard>
    )
  }
  const objectives = plan.active_version?.objectives.length ?? 0
  const review = plan.status === "needs_review"
  return (
    <WidgetCard icon={Briefcase} title="Business Plan" href="/dashboard/business" cta="View plan" status={{ label: review ? "Needs review" : "Active", tone: review ? "review" : "active" }}>
      <p className="text-lg font-bold text-foreground">{plan.cycle_label ?? "Operating plan"}</p>
      <p className="text-xs text-muted-foreground">v{plan.active_version?.version_number ?? 1} · {objectives} objective{objectives === 1 ? "" : "s"}</p>
    </WidgetCard>
  )
}
