"use client"

import { Users } from "lucide-react"
import { WidgetCard } from "./WidgetCard"
import type { TeamBootstrap } from "@/src/core/types/team/bootstrap"

export function TeamWidget({ team }: { team: TeamBootstrap | null }) {
  const members = (team?.members ?? []).filter((m) => m.status !== "archived")
  if (members.length === 0) {
    return (
      <WidgetCard icon={Users} title="Team" href="/dashboard/team" cta="Add members" status={{ label: "No members", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">Add team members to coach, set goals, and track.</p>
      </WidgetCard>
    )
  }
  const openGoals = (team?.team_goals ?? []).filter((g) => g.status !== "complete" && g.status !== "archived").length
  const hasSummary = !!team?.summary
  return (
    <WidgetCard icon={Users} title="Team" href="/dashboard/team" cta={hasSummary ? "View team" : "Generate summary"} status={{ label: `${members.length} member${members.length === 1 ? "" : "s"}`, tone: "active" }}>
      <div className="flex gap-4 text-sm">
        <span><span className="font-semibold text-foreground">{members.length}</span> <span className="text-muted-foreground">members</span></span>
        <span><span className="font-semibold text-foreground">{openGoals}</span> <span className="text-muted-foreground">open goals</span></span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{hasSummary ? "Team summary ready" : "No team summary yet"}</p>
    </WidgetCard>
  )
}
