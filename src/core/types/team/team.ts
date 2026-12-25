/** Team member + private category + invites + leader-assigned member goals (Phase 6). */
import type { LookupOption } from "./lookup"
import type { GoalStatus } from "./team-goals"

export type MemberStatus = "active" | "invited" | "archived"
export type InviteStatus = "pending" | "accepted" | "expired" | "revoked"

export const MEMBER_STATUS_LABELS: Record<MemberStatus, string> = {
  active: "Active",
  invited: "Invited",
  archived: "Archived",
}

/** Private leader/admin-only member category (lookup). */
export type TeamMemberCategory = LookupOption

export interface Invite {
  id: number
  leader_id: number
  team_member_id: number
  email: string
  status: InviteStatus
  expires_at: string | null
  accepted_at: string | null
  created_at?: string
  updated_at?: string
}

/** Leader-assigned goal for a specific member. */
export interface MemberGoal {
  id: number
  leader_id: number
  team_member_id: number
  title: string
  description: string | null
  status: GoalStatus
  due_date: string | null
  created_at?: string
  updated_at?: string
}

export interface TeamMember {
  id: number
  leader_id: number
  user_id: number | null
  name: string
  email: string | null
  title: string | null
  category_id: number | null
  category: TeamMemberCategory | null
  status: MemberStatus
  archived_at: string | null
  assigned_goals: MemberGoal[]
  invites: Invite[]
  created_at?: string
  updated_at?: string
}

export interface CreateMemberRequest {
  name: string
  email?: string | null
  title?: string | null
  category_key?: string | null
}

export interface UpdateMemberRequest {
  name?: string
  email?: string | null
  title?: string | null
  category_key?: string | null
  status?: MemberStatus
}

export interface CreateMemberGoalRequest {
  title: string
  description?: string | null
  status?: GoalStatus
  due_date?: string | null
}

export type UpdateMemberGoalRequest = {
  title?: string
  description?: string | null
  status?: GoalStatus
  due_date?: string | null
}
