/** Team culture/cadence assessment + editable lookup options (Phase 6). */
import type { LookupOption } from "./lookup"

export interface TeamCultureAssessment {
  id: number
  leader_id: number
  culture_option_id: number | null
  culture_option: LookupOption | null
  meeting_cadence_option_id: number | null
  meeting_cadence_option: LookupOption | null
  review_cadence_option_id: number | null
  review_cadence_option: LookupOption | null
  culture_descriptor: string | null
  meeting_cadence: string | null
  review_cadence: string | null
  notes: string | null
  created_at?: string
  updated_at?: string
}

export interface CultureOptions {
  culture: LookupOption[]
  meeting_cadence: LookupOption[]
  review_cadence: LookupOption[]
}

/** PATCH /team/culture — prefer option keys; include current keys to preserve them. */
export interface UpdateCultureRequest {
  culture_option_key?: string | null
  meeting_cadence_option_key?: string | null
  review_cadence_option_key?: string | null
  culture_descriptor?: string | null
  meeting_cadence?: string | null
  review_cadence?: string | null
  notes?: string | null
}
