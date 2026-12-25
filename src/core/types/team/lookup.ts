/** Shared prototype lookup-option shape (categories + culture/cadence options). */
export interface LookupOption {
  id: number
  key: string
  label: string
  description: string | null
  is_active: boolean
  content_status?: string
  source?: string | null
  requires_client_approval?: boolean
  approved_at?: string | null
  created_at?: string
  updated_at?: string
}
