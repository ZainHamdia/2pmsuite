/**
 * 2PM Suite — shared API envelope types.
 * Backend envelope: { success, message, data } | { success, message, errors }.
 */

export type ValidationErrors = Record<string, string[]>

export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  errors?: ValidationErrors | null
}

/** Shape attached to thrown errors by the api-client (`error.response`). */
export interface ApiErrorResponse {
  success: false
  message: string
  errors: ValidationErrors | null
  status: number
}
