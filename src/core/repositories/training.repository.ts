import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type {
  ModulesQuery,
  TrainingAssignment,
  TrainingModule,
  TrainingPlan,
  TrainingReflection,
  UpdateAssignmentRequest,
} from "../types/leadership/training"

type TrainingPlanResponse = ApiResponse<{ training_plan: TrainingPlan; created_count?: number }>
type ModulesResponse = ApiResponse<{ modules: TrainingModule[] }>
type AssignmentResponse = ApiResponse<{ assignment: TrainingAssignment }>
type ReflectionResponse = ApiResponse<{ reflection: TrainingReflection; assignment: TrainingAssignment }>

/** Leadership training plan + assignments/reflections. Calls same-origin BFF routes only. */
export class TrainingRepository {
  getTraining(): Promise<TrainingPlanResponse> {
    return apiClient.get<TrainingPlanResponse>(LOCAL.LEADERSHIP.TRAINING)
  }

  generatePlan(): Promise<TrainingPlanResponse> {
    return apiClient.post<TrainingPlanResponse>(LOCAL.LEADERSHIP.TRAINING_GENERATE, {})
  }

  getModules(params?: ModulesQuery): Promise<ModulesResponse> {
    const qs = params
      ? `?${new URLSearchParams(
          Object.entries(params).filter(([, v]) => v != null) as [string, string][],
        ).toString()}`
      : ""
    return apiClient.get<ModulesResponse>(`${LOCAL.TRAINING.MODULES}${qs}`)
  }

  updateAssignment(id: number, data: UpdateAssignmentRequest): Promise<AssignmentResponse> {
    return apiClient.patch<AssignmentResponse>(LOCAL.TRAINING.ASSIGNMENT(id), data)
  }

  addReflection(id: number, reflection: string): Promise<ReflectionResponse> {
    return apiClient.post<ReflectionResponse>(LOCAL.TRAINING.ASSIGNMENT_REFLECTIONS(id), { reflection })
  }
}

export const trainingRepository = new TrainingRepository()

export function useTrainingRepository(): TrainingRepository {
  return useMemo(() => trainingRepository, [])
}
