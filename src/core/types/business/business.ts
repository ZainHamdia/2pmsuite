/** Business profile + model lookup (Phase 5). snake_case mirrors the API. */

export type ContentStatus = "prototype" | "published" | string

export interface BusinessModel {
  id: number
  key: string
  name: string
  description: string | null
  content_status?: ContentStatus
  source?: string | null
  requires_client_approval?: boolean
  approved_at?: string | null
  created_at?: string
  updated_at?: string
}

export interface BusinessProfile {
  id: number
  leader_id: number
  industry: string | null
  business_model_id: number | null
  business_model: BusinessModel | null
  employee_count: number | null
  client_count: number | null
  revenue_range: string | null
  revenue_target: string | null
  metadata: Record<string, unknown> | null
  created_at?: string
  updated_at?: string
}

/** PATCH /business/profile — all fields optional/nullable. */
export interface UpdateProfileRequest {
  industry?: string | null
  business_model_id?: number | null
  employee_count?: number | null
  client_count?: number | null
  revenue_range?: string | null
  revenue_target?: string | null
  metadata?: Record<string, unknown> | null
}
