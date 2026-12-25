"use client"

import { ClipboardList } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { WidgetCard } from "./WidgetCard"
import type { Onboarding } from "@/src/core/types/onboarding/onboarding"

const TOTAL_STEPS = 5

export function OnboardingWidget({ onboarding }: { onboarding: Onboarding | null }) {
  const done = onboarding?.completed_steps.length ?? 0
  const pct = Math.round((done / TOTAL_STEPS) * 100)
  const complete = onboarding?.status === "complete"
  return (
    <WidgetCard
      icon={ClipboardList}
      title="Onboarding"
      href="/onboarding"
      cta={complete ? "Review setup" : "Continue setup"}
      status={complete ? { label: "Complete", tone: "set" } : { label: "In progress", tone: "active" }}
    >
      <p className="text-2xl font-bold text-foreground">{done}<span className="text-base font-medium text-muted-foreground">/{TOTAL_STEPS} steps</span></p>
      <Progress value={pct} className="mt-3 h-2" />
    </WidgetCard>
  )
}
