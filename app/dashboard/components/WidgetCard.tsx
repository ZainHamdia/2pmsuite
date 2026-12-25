"use client"

import Link from "next/link"
import { ArrowRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface WidgetStatus {
  label: string
  tone: "set" | "active" | "review" | "empty"
}

const TONE_CLASS: Record<WidgetStatus["tone"], string> = {
  set: "bg-success/10 text-success",
  active: "bg-info/10 text-info",
  review: "bg-warning/15 text-warning",
  empty: "bg-muted text-muted-foreground",
}

interface WidgetCardProps {
  icon: LucideIcon
  title: string
  href: string
  cta: string
  status?: WidgetStatus
  children: React.ReactNode
}

/** Shared dashboard widget shell: header (icon + title + status) → body → CTA link. */
export function WidgetCard({ icon: Icon, title, href, cta, status, children }: WidgetCardProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">{title}</h3>
        </div>
        {status && (
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", TONE_CLASS[status.tone])}>
            {status.label}
          </span>
        )}
      </div>

      <div className="flex-1">{children}</div>

      <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        {cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
