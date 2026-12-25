"use client"

import { Eye, Award } from "lucide-react"
import type { VisionBrandStatement } from "@/src/core/types/business/vision-brand"

interface VisionBrandOutputProps {
  statement: VisionBrandStatement | null
}

function StatementCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode
  title: string
  body: string | null
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">{icon}</div>
          <h3 className="font-semibold text-foreground">{title}</h3>
        </div>
        {body && <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">Generated</span>}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {body || "Not generated yet. Add your inputs above and generate."}
      </p>
    </div>
  )
}

/** Vision + brand statement output cards. */
export function VisionBrandOutput({ statement }: VisionBrandOutputProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <StatementCard icon={<Eye className="h-5 w-5 text-primary" />} title="Vision statement" body={statement?.generated_vision ?? null} />
      <StatementCard icon={<Award className="h-5 w-5 text-primary" />} title="Brand statement" body={statement?.generated_brand ?? null} />
    </div>
  )
}
