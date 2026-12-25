import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type { TeamBootstrap } from "../types/team/bootstrap"
import type {
  CreateMemberGoalRequest,
  CreateMemberRequest,
  Invite,
  MemberGoal,
  TeamMember,
  UpdateMemberGoalRequest,
  UpdateMemberRequest,
} from "../types/team/team"
import type { CreateTeamGoalRequest, TeamGoal, UpdateTeamGoalRequest } from "../types/team/team-goals"
import type { AttributeType, CreateAttributeRequest, TeamAttribute } from "../types/team/attributes"
import type { CultureOptions, TeamCultureAssessment, UpdateCultureRequest } from "../types/team/culture"
import type { OrgChartNode } from "../types/team/org-chart"
import type { TeamSummary } from "../types/team/summary"

type TeamResponse = ApiResponse<TeamBootstrap>
type MemberResponse = ApiResponse<{ member: TeamMember }>
type InviteResponse = ApiResponse<{ invite: Invite; invite_token?: string; member: TeamMember }>
type MemberGoalResponse = ApiResponse<{ goal: MemberGoal }>
type TeamGoalsResponse = ApiResponse<{ goals: TeamGoal[] }>
type TeamGoalResponse = ApiResponse<{ goal: TeamGoal }>
type AttributesResponse = ApiResponse<{ attributes: TeamAttribute[] }>
type AttributeResponse = ApiResponse<{ attribute: TeamAttribute }>
type CultureResponse = ApiResponse<{ assessment: TeamCultureAssessment | null; options: CultureOptions }>
type OrgChartResponse = ApiResponse<{ nodes: OrgChartNode[] }>
type SummaryResponse = ApiResponse<{ summary: TeamSummary | null }>

/** Leader-facing team management. Calls same-origin BFF routes only. */
export class TeamRepository {
  getTeam(): Promise<TeamResponse> {
    return apiClient.get<TeamResponse>(LOCAL.TEAM.TEAM)
  }

  createMember(data: CreateMemberRequest): Promise<MemberResponse> {
    return apiClient.post<MemberResponse>(LOCAL.TEAM.MEMBERS, data)
  }

  getMember(id: number): Promise<MemberResponse> {
    return apiClient.get<MemberResponse>(LOCAL.TEAM.MEMBER(id))
  }

  updateMember(id: number, data: UpdateMemberRequest): Promise<MemberResponse> {
    return apiClient.patch<MemberResponse>(LOCAL.TEAM.MEMBER(id), data)
  }

  archiveMember(id: number): Promise<MemberResponse> {
    return apiClient.delete<MemberResponse>(LOCAL.TEAM.MEMBER(id))
  }

  inviteMember(id: number): Promise<InviteResponse> {
    return apiClient.post<InviteResponse>(LOCAL.TEAM.MEMBER_INVITE(id), {})
  }

  createMemberGoal(id: number, data: CreateMemberGoalRequest): Promise<MemberGoalResponse> {
    return apiClient.post<MemberGoalResponse>(LOCAL.TEAM.MEMBER_GOALS(id), data)
  }

  updateMemberGoal(id: number, goal: number, data: UpdateMemberGoalRequest): Promise<MemberGoalResponse> {
    return apiClient.patch<MemberGoalResponse>(LOCAL.TEAM.MEMBER_GOAL(id, goal), data)
  }

  getTeamGoals(): Promise<TeamGoalsResponse> {
    return apiClient.get<TeamGoalsResponse>(LOCAL.TEAM.GOALS)
  }

  createTeamGoal(data: CreateTeamGoalRequest): Promise<TeamGoalResponse> {
    return apiClient.post<TeamGoalResponse>(LOCAL.TEAM.GOALS, data)
  }

  updateTeamGoal(id: number, data: UpdateTeamGoalRequest): Promise<TeamGoalResponse> {
    return apiClient.patch<TeamGoalResponse>(LOCAL.TEAM.GOAL(id), data)
  }

  getAttributes(type?: AttributeType): Promise<AttributesResponse> {
    const qs = type ? `?type=${type}` : ""
    return apiClient.get<AttributesResponse>(`${LOCAL.TEAM.ATTRIBUTES}${qs}`)
  }

  createAttribute(data: CreateAttributeRequest): Promise<AttributeResponse> {
    return apiClient.post<AttributeResponse>(LOCAL.TEAM.ATTRIBUTES, data)
  }

  deleteAttribute(id: number): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(LOCAL.TEAM.ATTRIBUTE(id))
  }

  getCulture(): Promise<CultureResponse> {
    return apiClient.get<CultureResponse>(LOCAL.TEAM.CULTURE)
  }

  updateCulture(data: UpdateCultureRequest): Promise<CultureResponse> {
    return apiClient.patch<CultureResponse>(LOCAL.TEAM.CULTURE, data)
  }

  getOrgChart(): Promise<OrgChartResponse> {
    return apiClient.get<OrgChartResponse>(LOCAL.TEAM.ORG_CHART)
  }

  getSummary(): Promise<SummaryResponse> {
    return apiClient.get<SummaryResponse>(LOCAL.TEAM.SUMMARY)
  }

  generateSummary(): Promise<SummaryResponse> {
    return apiClient.post<SummaryResponse>(LOCAL.TEAM.SUMMARY_GENERATE, {})
  }
}

export const teamRepository = new TeamRepository()

export function useTeamRepository(): TeamRepository {
  return useMemo(() => teamRepository, [])
}
