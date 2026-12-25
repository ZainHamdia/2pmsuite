"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { GeneratePlanCard, TrainingGroup } from "./components"
import { useLeadershipTrainingViewModel } from "@/src/core/viewmodels/leadership-training.viewmodel"
import type { TrainingAssignment, TrainingStatus } from "@/src/core/types/leadership/training"

export default function TrainingPage() {
  const vm = useLeadershipTrainingViewModel()

  useEffect(() => {
    vm.loadTraining()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const plan = vm.state.plan
  const needsSetup = !plan || plan.progress.status === "needs_setup"

  const onStatusChange = (a: TrainingAssignment, status: TrainingStatus) => vm.updateAssignment(a.id, status)
  const onAddReflection = (a: TrainingAssignment, reflection: string) => vm.addReflection(a.id, reflection)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/dashboard/leadership" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Leadership
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Training</h1>
        <p className="text-sm text-muted-foreground">Your personalized leadership development plan.</p>
      </div>

      {vm.state.isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : needsSetup ? (
        <GeneratePlanCard onGenerate={vm.generatePlan} isGenerating={vm.state.isGenerating} error={vm.state.generateError} />
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Overall progress</span>
              <span className="text-muted-foreground">{plan!.progress.completed}/{plan!.progress.total}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full pm-gradient" style={{ width: `${plan!.progress.percentage ?? 0}%` }} />
            </div>
          </div>

          {plan!.groups.map((g) => (
            <TrainingGroup
              key={g.key}
              group={g}
              updatingId={vm.state.updatingId}
              reflectingId={vm.state.reflectingId}
              onStatusChange={onStatusChange}
              onAddReflection={onAddReflection}
            />
          ))}
        </>
      )}
    </div>
  )
}
