import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type {
  Assessment,
  AssessmentAnswer,
  AssessmentAttempt,
  FocusArea,
  LeadershipStyle,
} from "../types/leadership/leadership"
import type {
  CreateGoalRequest,
  CreateGoalUpdateRequest,
  GoalUpdate,
  GoalsProgress,
  LeadershipGoal,
  UpdateGoalRequest,
} from "../types/leadership/goals"

type StylesResponse = ApiResponse<{ styles: LeadershipStyle[] }>
type AssessmentResponse = ApiResponse<{ assessment: Assessment }>
type AttemptResponse = ApiResponse<{ attempt: AssessmentAttempt }>
type ResultResponse = ApiResponse<{ result: AssessmentAttempt }>
type FocusAreasResponse = ApiResponse<{ focus_areas: FocusArea[] }>
type GoalsResponse = ApiResponse<{ goals: LeadershipGoal[]; progress: GoalsProgress }>
type GoalResponse = ApiResponse<{ goal: LeadershipGoal }>
type GoalUpdateResponse = ApiResponse<{ update: GoalUpdate; goal: LeadershipGoal }>

/** Leadership styles + Revision-2 assessment. Calls same-origin BFF routes only. */
export class LeadershipRepository {
  getStyles(): Promise<StylesResponse> {
    return apiClient.get<StylesResponse>(LOCAL.LEADERSHIP.STYLES)
  }

  getAssessment(): Promise<AssessmentResponse> {
    return apiClient.get<AssessmentResponse>(LOCAL.LEADERSHIP.ASSESSMENT)
  }

  getResult(): Promise<ResultResponse> {
    return apiClient.get<ResultResponse>(LOCAL.LEADERSHIP.RESULT)
  }

  createAttempt(answers?: AssessmentAnswer[]): Promise<AttemptResponse> {
    return apiClient.post<AttemptResponse>(LOCAL.LEADERSHIP.ATTEMPTS, answers ? { answers } : {})
  }

  getAttempt(id: number): Promise<AttemptResponse> {
    return apiClient.get<AttemptResponse>(LOCAL.LEADERSHIP.ATTEMPT(id))
  }

  saveAnswers(id: number, answers: AssessmentAnswer[]): Promise<AttemptResponse> {
    return apiClient.patch<AttemptResponse>(LOCAL.LEADERSHIP.ATTEMPT(id), { answers })
  }

  completeAttempt(id: number): Promise<AttemptResponse> {
    return apiClient.post<AttemptResponse>(LOCAL.LEADERSHIP.ATTEMPT_COMPLETE(id))
  }

  // --- Focus areas + goals (Phase 4) ---
  getFocusAreas(): Promise<FocusAreasResponse> {
    return apiClient.get<FocusAreasResponse>(LOCAL.LEADERSHIP.FOCUS_AREAS)
  }

  getGoals(): Promise<GoalsResponse> {
    return apiClient.get<GoalsResponse>(LOCAL.LEADERSHIP.GOALS)
  }

  createGoal(data: CreateGoalRequest): Promise<GoalResponse> {
    return apiClient.post<GoalResponse>(LOCAL.LEADERSHIP.GOALS, data)
  }

  updateGoal(id: number, data: UpdateGoalRequest): Promise<GoalResponse> {
    return apiClient.patch<GoalResponse>(LOCAL.LEADERSHIP.GOAL(id), data)
  }

  addGoalUpdate(id: number, data: CreateGoalUpdateRequest): Promise<GoalUpdateResponse> {
    return apiClient.post<GoalUpdateResponse>(LOCAL.LEADERSHIP.GOAL_UPDATES(id), data)
  }
}

export const leadershipRepository = new LeadershipRepository()

export function useLeadershipRepository(): LeadershipRepository {
  return useMemo(() => leadershipRepository, [])
}
