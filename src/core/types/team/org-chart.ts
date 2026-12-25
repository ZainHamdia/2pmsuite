/** Team org chart node (Phase 6 — read-only render this phase). */
import type { TeamMember } from "./team"

export interface OrgChartNode {
  id: number
  leader_id: number
  team_member_id: number | null
  parent_id: number | null
  label: string | null
  role_title: string | null
  sort_order: number
  team_member?: TeamMember | null
  created_at?: string
  updated_at?: string
}
