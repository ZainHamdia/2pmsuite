"use client"

import { ArrowLeft, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PlaceholderStepProps {
  title: string
  description: string
  onBack: () => void
  onGoToDashboard: () => void
}

/** Placeholder for onboarding steps not yet built (assessment/goals/training — later phases). */
export function PlaceholderStep({ title, description, onBack, onGoToDashboard }: PlaceholderStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center py-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Clock className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          type="button"
          onClick={onGoToDashboard}
          className="h-11 pm-gradient pm-button-shadow font-semibold"
        >
          Go to Dashboard
        </Button>
      </div>
    </div>
  )
}
