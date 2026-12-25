"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { INDUSTRIES, REVENUE_RANGES } from "../constants"
import type { BusinessProfile, UpdateProfileRequest } from "@/src/core/types/business/business"

interface EditBusinessDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile: BusinessProfile | null
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  onSubmit: (values: UpdateProfileRequest) => void | Promise<void>
}

interface FormState {
  industry: string
  employee_count: string
  client_count: string
  revenue_range: string
  revenue_target: string
}

const toForm = (p: BusinessProfile | null): FormState => ({
  industry: p?.industry ?? "",
  employee_count: p?.employee_count != null ? String(p.employee_count) : "",
  client_count: p?.client_count != null ? String(p.client_count) : "",
  revenue_range: p?.revenue_range ?? "",
  revenue_target: p?.revenue_target ?? "",
})

const digits = (v: string) => v.replace(/[^\d]/g, "").slice(0, 7)

/** Edit core business profile fields (model selection lives on the Business Model page). */
export function EditBusinessDetailsDialog({
  open,
  onOpenChange,
  profile,
  isSaving = false,
  errors,
  onSubmit,
}: EditBusinessDetailsDialogProps) {
  const [form, setForm] = useState<FormState>(toForm(profile))

  useEffect(() => {
    if (open) setForm(toForm(profile))
  }, [open, profile])

  const fieldErr = (n: string) => errors?.[n]?.[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      industry: form.industry || null,
      employee_count: form.employee_count ? Number(form.employee_count) : null,
      client_count: form.client_count ? Number(form.client_count) : null,
      revenue_range: form.revenue_range || null,
      revenue_target: form.revenue_target || null,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle>Edit business details</DialogTitle>
          <DialogDescription>These fields tailor your plans and recommendations.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label>Industry</Label>
            <Select value={form.industry} onValueChange={(v) => setForm((f) => ({ ...f, industry: v }))}>
              <SelectTrigger className={cn("h-11", fieldErr("industry") && "border-destructive")}>
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((i) => (
                  <SelectItem key={i} value={i}>{i}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldErr("industry") && <p className="text-sm text-destructive">{fieldErr("industry")}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="biz-emp">Employee count</Label>
              <Input id="biz-emp" className="h-11" inputMode="numeric" value={form.employee_count}
                onChange={(e) => setForm((f) => ({ ...f, employee_count: digits(e.target.value) }))} placeholder="e.g. 5" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="biz-cli">Client count</Label>
              <Input id="biz-cli" className="h-11" inputMode="numeric" value={form.client_count}
                onChange={(e) => setForm((f) => ({ ...f, client_count: digits(e.target.value) }))} placeholder="e.g. 24" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Revenue range</Label>
              <Select value={form.revenue_range} onValueChange={(v) => setForm((f) => ({ ...f, revenue_range: v }))}>
                <SelectTrigger className="h-11"><SelectValue placeholder="Select range" /></SelectTrigger>
                <SelectContent>
                  {REVENUE_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="biz-target">Revenue target</Label>
              <Input id="biz-target" className="h-11" value={form.revenue_target} maxLength={40}
                onChange={(e) => setForm((f) => ({ ...f, revenue_target: e.target.value }))} placeholder='e.g. "$750k"' />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" className="pm-gradient pm-button-shadow font-semibold" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
