"use client"

import { Building2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BusinessProfile } from "@/src/core/types/business/business"

interface ProfileSummaryCardProps {
  businessName: string
  profile: BusinessProfile | null
  onEdit: () => void
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium text-foreground">{value || "—"}</p>
    </div>
  )
}

/** Business overview header card: name + key profile fields + edit. */
export function ProfileSummaryCard({ businessName, profile, onEdit }: ProfileSummaryCardProps) {
  const size = profile?.employee_count != null ? `${profile.employee_count} employees` : "—"
  const clients = profile?.client_count != null ? `${profile.client_count} clients` : "—"
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-info/10">
            <Building2 className="h-6 w-6 text-info" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{businessName || "Your business"}</h2>
            <p className="text-sm text-muted-foreground">Business overview</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={onEdit}>
          <Pencil className="h-4 w-4" /> View profile
        </Button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Industry" value={profile?.industry ?? ""} />
        <Field label="Business model" value={profile?.business_model?.name ?? ""} />
        <Field label="Team size" value={size} />
        <Field label="Clients" value={clients} />
        <Field label="Revenue range" value={profile?.revenue_range ?? ""} />
        <Field label="Revenue target" value={profile?.revenue_target ?? ""} />
      </div>
    </div>
  )
}
