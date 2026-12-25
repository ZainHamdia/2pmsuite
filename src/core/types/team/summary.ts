/** AI-generated team summary (Phase 6). */
export interface TeamSummary {
  id: number
  leader_id: number
  summary: string
  input_snapshot: Record<string, unknown> | null
  generated_by_ai_job_id: number | null
  generated_at: string | null
  created_at?: string
  updated_at?: string
}
