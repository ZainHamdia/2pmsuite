/** Business vision & brand statement (Phase 5). */

export type GenerationSource = "user" | "ai" | "admin"

export interface VisionBrandStatement {
  id: number
  leader_id: number
  version_number: number
  vision_input: string | null
  brand_input: string | null
  generated_vision: string | null
  generated_brand: string | null
  generation_source: GenerationSource
  is_active: boolean
  generated_by_ai_job_id?: number | null
  generated_at: string | null
  created_at?: string
  updated_at?: string
}

/** POST /business/vision-brand/generate — the API only accepts these two fields. */
export interface GenerateVisionBrandRequest {
  vision_input?: string | null
  brand_input?: string | null
}

/**
 * Richer UI inputs (per design). Folded into the API's two fields before sending:
 * vision_input ← industry + outcomes; brand_input ← target customer + core values.
 */
export interface VisionBrandInputValues {
  industry: string
  target_customer: string
  outcomes: string
  core_values: string
}

export function foldVisionBrandInputs(v: VisionBrandInputValues): GenerateVisionBrandRequest {
  const vision = [v.industry.trim(), v.outcomes.trim()].filter(Boolean).join("\n")
  const brand = [v.target_customer.trim(), v.core_values.trim()].filter(Boolean).join("\n")
  return { vision_input: vision || null, brand_input: brand || null }
}
