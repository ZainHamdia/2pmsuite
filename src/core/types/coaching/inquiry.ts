/** Coaching inquiries (Phase 8). */

export type InquiryType = "public" | "leader" | "team_member"
export type InquiryStatus = "open" | "in_progress" | "resolved" | "archived"

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  archived: "Archived",
}

export const inquiryStatusLabel = (s: InquiryStatus): string => INQUIRY_STATUS_LABELS[s] ?? s

/** Non-internal admin reply (the user API only returns is_internal=false). */
export interface InquiryReply {
  id: number
  inquiry_id: number
  admin_id: number | null
  user_id: number | null
  body: string
  is_internal: boolean
  created_at: string
  updated_at?: string
}

export interface CoachInquiry {
  id: number
  inquiry_type: InquiryType
  user_id: number | null
  leader_id: number | null
  team_member_id: number | null
  name: string
  email: string | null
  phone: string | null
  company: string | null
  source_page: string | null
  message: string
  status: InquiryStatus
  read_at: string | null
  resolved_at: string | null
  replies: InquiryReply[]
  created_at: string
  updated_at?: string
}

/** Leader inquiry — backend derives name/email/phone from the auth token. */
export interface CreateLeaderInquiryRequest {
  message: string
  source_page?: string | null
}

/** Public inquiry — email OR phone required (validated by backend). */
export interface CreatePublicInquiryRequest {
  name: string
  email?: string | null
  phone?: string | null
  company?: string | null
  source_page?: string | null
  message: string
}
