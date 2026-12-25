"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  PARTNER_ROLE_OPTIONS,
  type CreatePartnerRequest,
  type Partner,
  type PartnerRoleType,
} from "@/src/core/types/leader/leader"

interface PartnerFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Present = edit mode; absent = create mode. */
  partner?: Partner | null
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  onSubmit: (values: CreatePartnerRequest) => void | Promise<void>
}

const empty: CreatePartnerRequest = { name: "", role_type: "partner", email: "", notes: "" }

/** Add/edit a single partner record. */
export function PartnerFormDialog({
  open,
  onOpenChange,
  partner,
  isSaving = false,
  errors,
  onSubmit,
}: PartnerFormDialogProps) {
  const [values, setValues] = useState<CreatePartnerRequest>(empty)

  useEffect(() => {
    if (open) {
      setValues(
        partner
          ? {
              name: partner.name,
              role_type: partner.role_type,
              email: partner.email ?? "",
              notes: partner.notes ?? "",
            }
          : empty,
      )
    }
  }, [open, partner])

  const fieldErr = (name: string) => errors?.[name]?.[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(values)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{partner ? "Edit partner" : "Add partner"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="partner-name">Name *</Label>
            <Input
              id="partner-name"
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              className={cn("h-11", fieldErr("name") && "border-destructive")}
              placeholder="Full name"
            />
            {fieldErr("name") && <p className="text-sm text-destructive">{fieldErr("name")}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="partner-role">Role type *</Label>
            <Select
              value={values.role_type}
              onValueChange={(val) => setValues((v) => ({ ...v, role_type: val as PartnerRoleType }))}
            >
              <SelectTrigger id="partner-role" className={cn("h-11", fieldErr("role_type") && "border-destructive")}>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                {PARTNER_ROLE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErr("role_type") && <p className="text-sm text-destructive">{fieldErr("role_type")}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="partner-email">Email</Label>
            <Input
              id="partner-email"
              type="email"
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
              className={cn("h-11", fieldErr("email") && "border-destructive")}
              placeholder="name@example.com"
            />
            {fieldErr("email") && <p className="text-sm text-destructive">{fieldErr("email")}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="partner-notes">Notes</Label>
            <Textarea
              id="partner-notes"
              value={values.notes}
              onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
              placeholder="Optional notes"
              rows={3}
            />
            {fieldErr("notes") && <p className="text-sm text-destructive">{fieldErr("notes")}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" className="pm-gradient pm-button-shadow font-semibold" disabled={isSaving}>
              {isSaving ? "Saving..." : partner ? "Save changes" : "Add partner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
