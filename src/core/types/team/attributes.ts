/** Collective team strengths and gaps (Phase 6). */
export type AttributeType = "strength" | "gap"
export type AttributeSource = "leader" | "ai" | "admin"

export interface TeamAttribute {
  id: number
  leader_id: number
  type: AttributeType
  label: string
  description: string | null
  source: AttributeSource
  created_at?: string
  updated_at?: string
}

export interface CreateAttributeRequest {
  type: AttributeType
  label: string
  description?: string | null
}
