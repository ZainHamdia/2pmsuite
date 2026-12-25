"use client"

import { Target, Trophy, CalendarDays, Users } from "lucide-react"
import { getBusinessModelContent } from "../../constants"
import type { BusinessModel } from "@/src/core/types/business/business"

interface ModelContentPanelsProps {
  model: BusinessModel | null
}

function TextPanel({ icon, title, body, tone }: { icon: React.ReactNode; title: string; body: string; tone: string }) {
  return (
    <div className={`rounded-2xl border border-border p-6 ${tone}`}>
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-semibold text-foreground">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  )
}

function ListPanel({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        {icon}
        <h3 className="font-semibold text-foreground">{title}</h3>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Static reference content for the selected model (keyed by API model `key`). */
export function ModelContentPanels({ model }: ModelContentPanelsProps) {
  if (!model) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
        Select a business model to see focus areas, goals, and recommended meetings & committees.
      </div>
    )
  }
  const content = getBusinessModelContent(model.key, model.description)
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <TextPanel icon={<Target className="h-5 w-5 text-primary" />} title="Focus areas" body={content.focusGoals} tone="bg-primary/5" />
        <TextPanel icon={<Trophy className="h-5 w-5 text-pm-teal" />} title="Primary goals" body={content.primaryGoals} tone="bg-pm-teal-muted/30" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <ListPanel icon={<CalendarDays className="h-5 w-5 text-primary" />} title="Recommended meetings" items={content.recommendedMeetings} />
        <ListPanel icon={<Users className="h-5 w-5 text-primary" />} title="Recommended committees" items={content.recommendedCommittees} />
      </div>
    </div>
  )
}
