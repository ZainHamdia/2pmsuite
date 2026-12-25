"use client"

import { Users } from "lucide-react"
import { TeamMemberRow } from "./TeamMemberRow"
import type { TeamMember } from "@/src/core/types/team/team"

interface TeamMembersListProps {
  members: TeamMember[]
  onView: (member: TeamMember) => void
  onInvite: (member: TeamMember) => void
  onRemove: (member: TeamMember) => void
  invitingId?: number | null
}

/** Team member list card (active + invited; archived hidden). */
export function TeamMembersList({ members, onView, onInvite, onRemove, invitingId }: TeamMembersListProps) {
  const visible = members.filter((m) => m.status !== "archived")
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Team Members</h2>
        <span className="text-sm text-muted-foreground">{visible.length}</span>
      </div>
      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-10 text-center">
          <Users className="mb-2 h-6 w-6 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">No team members yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Add your first member to get started.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {visible.map((m) => (
            <TeamMemberRow key={m.id} member={m} onView={onView} onInvite={onInvite} onRemove={onRemove} invitingId={invitingId} />
          ))}
        </div>
      )}
    </div>
  )
}
