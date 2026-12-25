"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { MemberForm, MemberGoalsManager } from "./components"
import { useTeamMemberViewModel } from "@/src/core/viewmodels/team-member.viewmodel"
import type { CreateMemberGoalRequest, UpdateMemberGoalRequest, UpdateMemberRequest } from "@/src/core/types/team/team"

export default function EditTeamMemberPage() {
  const router = useRouter()
  const params = useParams()
  const id = Number(params.id)
  const vm = useTeamMemberViewModel()

  useEffect(() => {
    vm.loadMember(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const member = vm.state.member

  const onSave = async (data: UpdateMemberRequest) => {
    if (await vm.update(id, data)) {
      toast.success("Team member updated.")
      router.push("/dashboard/team")
    }
  }
  const onAddGoal = async (v: CreateMemberGoalRequest) => { if (await vm.addGoal(id, v)) toast.success("Goal added.") }
  const onUpdateGoal = async (goalId: number, v: UpdateMemberGoalRequest) => { if (await vm.updateGoal(id, goalId, v)) toast.success("Goal updated.") }
  const onArchiveGoal = async (goalId: number) => { if (await vm.archiveGoal(id, goalId)) toast.success("Goal archived.") }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/dashboard/team" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Team
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Edit Team Member</h1>
        <p className="text-sm text-muted-foreground">Update details and manage assigned goals.</p>
      </div>

      {vm.state.isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : !member ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">Team member not found.</p>
      ) : (
        <>
          <MemberForm
            categories={vm.state.categories}
            initial={{ name: member.name, email: member.email ?? "", title: member.title ?? "", category_key: member.category?.key ?? "" }}
            isSaving={vm.state.isSaving}
            errors={vm.state.validationErrors}
            onSubmit={onSave}
            onCancel={() => router.push("/dashboard/team")}
          />
          <MemberGoalsManager goals={member.assigned_goals} isSaving={vm.state.goalSaving} onAdd={onAddGoal} onUpdate={onUpdateGoal} onArchive={onArchiveGoal} />
        </>
      )}
    </div>
  )
}
