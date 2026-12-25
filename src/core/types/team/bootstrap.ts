/** GET /team bootstrap payload (Phase 6). */
import type { TeamMember, TeamMemberCategory } from "./team"
import type { TeamGoal } from "./team-goals"
import type { TeamAttribute } from "./attributes"
import type { TeamCultureAssessment } from "./culture"
import type { OrgChartNode } from "./org-chart"
import type { TeamSummary } from "./summary"

export interface TeamBootstrap {
  members: TeamMember[]
  categories: TeamMemberCategory[]
  team_goals: TeamGoal[]
  attributes: TeamAttribute[]
  culture: TeamCultureAssessment | null
  org_chart: OrgChartNode[]
  summary: TeamSummary | null
}
