"use client"

import Link from "next/link"
import { Lightbulb, Settings, Target, TrendingUp, ArrowRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface NavCardStatus {
  label: string
  tone: "set" | "active" | "review" | "empty"
}

export interface BusinessNavCard {
  id: string
  title: string
  description: string
  href: string
  icon: LucideIcon
  status: NavCardStatus
}

const TONE_CLASS: Record<NavCardStatus["tone"], string> = {
  set: "bg-success/10 text-success",
  active: "bg-info/10 text-info",
  review: "bg-warning/15 text-warning",
  empty: "bg-muted text-muted-foreground",
}

export const BUSINESS_NAV_ICONS = { Lightbulb, Settings, Target, TrendingUp }

interface BusinessNavCardsProps {
  cards: BusinessNavCard[]
}

/** 2x2 grid of links to the business sub-pages, each with a status badge. */
export function BusinessNavCards({ cards }: BusinessNavCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Link key={card.id} href={card.href}>
            <div className="group h-full rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 pm-card-hover">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{card.title}</h3>
                    <p className="text-sm text-muted-foreground">{card.description}</p>
                  </div>
                </div>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", TONE_CLASS[card.status.tone])}>
                  {card.status.label}
                </span>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
