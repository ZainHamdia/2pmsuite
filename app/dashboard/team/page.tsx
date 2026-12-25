"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { UserPlus, Network, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  TeamPulseCard,
  TeamMembersList,
  MemberProfileDialog,
  RemoveMemberDialog,
  CultureCadenceCard,
  CultureAssessmentDialog,
  CollectiveAttributesCard,
  TeamGoalsSection,
  TeamGoalDialog,
  OrgChartDialog,
} from "./components"
import { useTeamViewModel } from "@/src/core/viewmodels/team.viewmodel"
import type { TeamMember } from "@/src/core/types/team/team"
import type { CreateTeamGoalRequest, TeamGoal } from "@/src/core/types/team/team-goals"
import type { UpdateCultureRequest } from "@/src/core/types/team/culture"

export default function TeamPage() {
  const vm = useTeamViewModel()
  const [viewMember, setViewMember] = useState<TeamMember | null>(null)
  const [removeTarget, setRemoveTarget] = useState<TeamMember | null>(null)
  const [cultureOpen, setCultureOpen] = useState(false)
  const [goalDialog, setGoalDialog] = useState<{ open: boolean; goal: TeamGoal | null }>({ open: false, goal: null })
  const [orgOpen, setOrgOpen] = useState(false)

  useEffect(() => {
    vm.load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])
  useEffect(() => {
    if (vm.state.generateError) toast.error(vm.state.generateError)
  }, [vm.state.generateError])

  const onInvite = async (m: TeamMember) => { if (await vm.inviteMember(m.id)) toast.success(`Invite sent to ${m.name}.`) }
  const confirmRemove = async () => { if (removeTarget && (await vm.archiveMember(removeTarget.id))) { setRemoveTarget(null); toast.success("Team member archived.") } }
  const onSaveCulture = async (v: UpdateCultureRequest) => { if (await vm.saveCulture(v)) { setCultureOpen(false); toast.success("Culture updated.") } }
  const onSubmitGoal = async (v: CreateTeamGoalRequest) => {
    const ok = goalDialog.goal ? await vm.editTeamGoal(goalDialog.goal.id, v) : await vm.addTeamGoal(v)
    if (ok) { setGoalDialog({ open: false, goal: null }); toast.success("Team goal saved.") }
  }
  const onArchiveGoal = async (g: TeamGoal) => { if (await vm.archiveTeamGoal(g.id)) toast.success("Team goal archived.") }
  const onGenerate = async () => { if (await vm.generateSummary()) toast.success("Team summary generated.") }

  if (vm.state.isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-40" />
        <div className="skeleton h-24 rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Team</h1>
          <p className="mt-1 text-muted-foreground">Build, coach, and track your team.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={() => setOrgOpen(true)}><Network className="h-4 w-4" /> Org chart</Button>
          <Button asChild className="gap-2 pm-gradient pm-button-shadow font-semibold">
            <Link href="/dashboard/team/add"><UserPlus className="h-4 w-4" /> Add member</Link>
          </Button>
        </div>
      </div>

      <TeamPulseCard summary={vm.state.summary} onGenerate={onGenerate} isGenerating={vm.state.isGenerating} error={vm.state.generateError} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TeamMembersList members={vm.state.members} onView={setViewMember} onInvite={onInvite} onRemove={setRemoveTarget} invitingId={vm.state.invitingId} />
        </div>
        <div className="space-y-6">
          <CultureCadenceCard assessment={vm.state.culture} onEdit={() => setCultureOpen(true)} />
          <CollectiveAttributesCard attributes={vm.state.attributes} onAdd={vm.addAttribute} onDelete={vm.removeAttribute} addingType={vm.state.attrAdding} deletingId={vm.state.attrDeleting} />
        </div>
      </div>

      <TeamGoalsSection goals={vm.state.teamGoals} onAdd={() => setGoalDialog({ open: true, goal: null })} onEdit={(g) => setGoalDialog({ open: true, goal: g })} onArchive={onArchiveGoal} />

      <MemberProfileDialog member={viewMember} onOpenChange={(o) => !o && setViewMember(null)} />
      <RemoveMemberDialog member={removeTarget} onOpenChange={(o) => !o && setRemoveTarget(null)} onConfirm={confirmRemove} isArchiving={vm.state.archivingId === removeTarget?.id} />
      <CultureAssessmentDialog open={cultureOpen} onOpenChange={setCultureOpen} assessment={vm.state.culture} options={vm.state.cultureOptions} isSaving={vm.state.cultureSaving} onSubmit={onSaveCulture} />
      <TeamGoalDialog open={goalDialog.open} onOpenChange={(o) => setGoalDialog((s) => ({ ...s, open: o }))} goal={goalDialog.goal} isSaving={vm.state.goalSaving} onSubmit={onSubmitGoal} />
      <OrgChartDialog open={orgOpen} onOpenChange={setOrgOpen} members={vm.state.members} nodes={vm.state.orgChart} />
    </div>
  )
}
