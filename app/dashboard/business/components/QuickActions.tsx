"use client"

import Link from "next/link"
import { Sparkles, Lightbulb, TrendingUp } from "lucide-react"

const ACTIONS = [
  { id: "plan", label: "Generate business plan", description: "AI operating plan by quarter", href: "/dashboard/business/planning", icon: Sparkles },
  { id: "vision", label: "Vision & brand", description: "Generate your statements", href: "/dashboard/business/vision-brand", icon: Lightbulb },
  { id: "strategy", label: "5-year strategy", description: "Long-range roadmap", href: "/dashboard/business/strategy", icon: TrendingUp },
]

/** Navigation shortcuts to the main business actions. */
export function QuickActions() {
  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-foreground">Quick actions</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {ACTIONS.map((a) => {
          const Icon = a.icon
          return (
            <Link
              key={a.id}
              href={a.href}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/30 hover:bg-primary/5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{a.label}</p>
                <p className="text-xs text-muted-foreground">{a.description}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
