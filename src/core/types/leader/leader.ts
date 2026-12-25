/** 2PM leader profile + partner records (Phase 2). */

export interface LeaderProfile {
  id: number
  user_id: number
  business_name: string | null
  title: string | null
  phone: string | null
  location: string | null
  website: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface UpdateLeaderProfileRequest {
  business_name?: string
  title?: string
  phone?: string
  location?: string
  website?: string
  metadata?: Record<string, unknown>
}

export type PartnerRoleType = "partner" | "second_in_command" | "prospective_partner"

export const PARTNER_ROLE_OPTIONS: { value: PartnerRoleType; label: string }[] = [
  { value: "partner", label: "Partner" },
  { value: "second_in_command", label: "Second-in-command" },
  { value: "prospective_partner", label: "Prospective partner" },
]

export function partnerRoleLabel(role: PartnerRoleType): string {
  return PARTNER_ROLE_OPTIONS.find((o) => o.value === role)?.label ?? role
}

export interface Partner {
  id: number
  leader_id: number
  name: string
  role_type: PartnerRoleType
  email: string | null
  notes: string | null
  sort_order: number
  created_at: string
  updated_at: string
}

export interface CreatePartnerRequest {
  name: string
  role_type: PartnerRoleType
  email?: string
  notes?: string
  sort_order?: number
}

export type UpdatePartnerRequest = Partial<CreatePartnerRequest>
