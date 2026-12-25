"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus, Target, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { FocusAreasPanel, GoalCard, GoalFormDialog, GoalUpdateDialog } from "./components"
import { useLeadershipGoalsViewModel } from "@/src/core/viewmodels/leadership-goals.viewmodel"
import type { CreateGoalRequest, CreateGoalUpdateRequest, LeadershipGoal } from "@/src/core/types/leadership/goals"
import type { FocusArea } from "@/src/core/types/leadership/leadership"

export default function GoalsPage() {
  const vm = useLeadershipGoalsViewModel()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LeadershipGoal | null>(null)
  const [updateTarget, setUpdateTarget] = useState<LeadershipGoal | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<LeadershipGoal | null>(null)

  useEffect(() => {
    vm.loadFocusAreas()
    vm.loadGoals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const visibleGoals = vm.state.goals.filter((g) => g.status !== "archived")
  const usedFocusAreaIds = vm.state.goals.map((g) => g.focus_area_id).filter((x): x is number => x != null)

  const onFormSubmit = async (values: CreateGoalRequest) => {
    const ok = editing
      ? await vm.updateGoal(editing.id, {
          title: values.title,
          description: values.description,
          due_period: values.due_period,
          status: values.status,
        })
      : await vm.createGoal(values)
    if (ok) {
      setFormOpen(false)
      toast.success(editing ? "Goal updated." : "Goal created.")
    }
  }
  const onUpdateSubmit = async (values: CreateGoalUpdateRequest) => {
    if (!updateTarget) return
    const ok = await vm.addUpdate(updateTarget.id, values)
    if (ok) {
      setUpdateTarget(null)
      toast.success("Update added.")
    }
  }
  const onCreateFromFocus = async (fa: FocusArea) => {
    const ok = await vm.createGoalFromFocusArea(fa.id)
    if (ok) toast.success("Goal created from focus area.")
  }
  const confirmArchive = async () => {
    if (!archiveTarget) return
    const ok = await vm.archiveGoal(archiveTarget.id)
    if (ok) {
      setArchiveTarget(null)
      toast.success("Goal archived.")
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/dashboard/leadership" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Leadership
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-foreground">Leadership Goals</h1>
          <p className="text-sm text-muted-foreground">Development goals built from your assessment and priorities.</p>
        </div>
        <Button onClick={() => { setEditing(null); setFormOpen(true) }} className="gap-2 pm-gradient pm-button-shadow font-semibold">
          <Plus className="h-4 w-4" /> Add goal
        </Button>
      </div>

      <FocusAreasPanel
        focusAreas={vm.state.focusAreas}
        usedFocusAreaIds={usedFocusAreaIds}
        isLoading={vm.state.isLoadingFocus}
        creatingId={vm.state.creatingFocusId}
        onCreateGoal={onCreateFromFocus}
      />

      {vm.state.isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : visibleGoals.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">No goals yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Create a goal from a focus area above, or add a custom one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleGoals.map((g) => (
            <GoalCard key={g.id} goal={g} onEdit={(goal) => { setEditing(goal); setFormOpen(true) }} onAddUpdate={setUpdateTarget} onArchive={setArchiveTarget} />
          ))}
        </div>
      )}

      <GoalFormDialog open={formOpen} onOpenChange={setFormOpen} goal={editing} isSaving={vm.state.isSaving} errors={vm.state.validationErrors} onSubmit={onFormSubmit} />
      <GoalUpdateDialog open={!!updateTarget} onOpenChange={(o) => !o && setUpdateTarget(null)} goalTitle={updateTarget?.title} currentStatus={updateTarget?.status} isSaving={vm.state.isSaving} onSubmit={onUpdateSubmit} />

      <AlertDialog open={!!archiveTarget} onOpenChange={(o) => !o && setArchiveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive goal?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget ? `"${archiveTarget.title}" will be archived and hidden from your goals.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={vm.state.isSaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); confirmArchive() }} disabled={vm.state.isSaving} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Archive
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
