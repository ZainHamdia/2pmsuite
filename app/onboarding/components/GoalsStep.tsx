"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Plus, Check, Target, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GOAL_AREA_OPTIONS, goalAreaLabel, type GoalSourceType, type LeadershipGoal } from "@/src/core/types/leadership/goals"
import type { FocusArea } from "@/src/core/types/leadership/leadership"

interface GoalsStepProps {
  focusAreas: FocusArea[]
  goals: LeadershipGoal[]
  usedFocusAreaIds: number[]
  isLoading?: boolean
  isBusy?: boolean
  onCreateFromFocus: (fa: FocusArea) => void
  onCreateCustom: (title: string, sourceType: GoalSourceType) => void
  onBack: () => void
  onContinue: () => void
}

/** Onboarding Step 4 — turn assessment focus areas into goals (+ optional custom). */
export function GoalsStep({
  focusAreas,
  goals,
  usedFocusAreaIds,
  isLoading = false,
  isBusy = false,
  onCreateFromFocus,
  onCreateCustom,
  onBack,
  onContinue,
}: GoalsStepProps) {
  const [showCustom, setShowCustom] = useState(false)
  const [title, setTitle] = useState("")
  const [area, setArea] = useState<GoalSourceType>("personal_leadership")

  const addCustom = () => {
    if (!title.trim()) return
    onCreateCustom(title.trim(), area)
    setTitle("")
    setShowCustom(false)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Step 4 — Goals</h2>
        <p className="text-sm text-muted-foreground">Turn your assessment focus areas into leadership goals.</p>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Focus areas</span>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : focusAreas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No focus areas yet.{" "}
            <Link href="/dashboard/leadership/assessment" className="font-medium text-primary hover:underline">
              Complete your assessment
            </Link>{" "}
            first.
          </p>
        ) : (
          <ul className="space-y-2">
            {focusAreas.map((fa) => {
              const used = usedFocusAreaIds.includes(fa.id)
              return (
                <li key={fa.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
                  <span className="font-medium text-foreground">{fa.trait?.name ?? "Focus area"}</span>
                  {used ? (
                    <span className="inline-flex items-center gap-1 text-sm text-success"><Check className="h-4 w-4" /> Added</span>
                  ) : (
                    <Button size="sm" variant="outline" className="gap-1.5" disabled={isBusy} onClick={() => onCreateFromFocus(fa)}>
                      <Plus className="h-4 w-4" /> Create goal
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {goals.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Your goals ({goals.length})</p>
          {goals.map((g) => (
            <div key={g.id} className="flex items-center gap-2 rounded-lg border border-border bg-card p-3">
              <Check className="h-4 w-4 text-success" />
              <span className="text-sm text-foreground">{g.title}</span>
              <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{goalAreaLabel(g.source_type)}</span>
            </div>
          ))}
        </div>
      )}

      {showCustom ? (
        <div className="space-y-3 rounded-xl border border-border p-4">
          <div className="space-y-2">
            <Label htmlFor="custom-goal-title">Custom goal title</Label>
            <Input id="custom-goal-title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-11" placeholder="e.g. Improve weekly coaching" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="custom-goal-area">Area</Label>
            <Select value={area} onValueChange={(v) => setArea(v as GoalSourceType)}>
              <SelectTrigger id="custom-goal-area" className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {GOAL_AREA_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowCustom(false)} disabled={isBusy}>Cancel</Button>
            <Button size="sm" className="pm-gradient pm-button-shadow font-semibold" onClick={addCustom} disabled={isBusy || !title.trim()}>Add goal</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full gap-2" onClick={() => setShowCustom(true)}>
          <Plus className="h-4 w-4" /> Add a custom goal
        </Button>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack} className="gap-1.5" disabled={isBusy}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button type="button" onClick={onContinue} disabled={isBusy || goals.length === 0} className="h-11 gap-2 pm-gradient pm-button-shadow font-semibold">
          {isBusy ? "Saving..." : "Continue"} {!isBusy && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
