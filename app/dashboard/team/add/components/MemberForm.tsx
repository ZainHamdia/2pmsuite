"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { CreateMemberRequest, TeamMemberCategory } from "@/src/core/types/team/team"

export interface MemberFormValues {
  name: string
  email: string
  title: string
  category_key: string
}

interface MemberFormProps {
  categories: TeamMemberCategory[]
  initial?: Partial<MemberFormValues>
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  submitLabel?: string
  onSubmit: (values: CreateMemberRequest) => void | Promise<void>
  onCancel: () => void
}

const NONE = "__none__"

/** Team member basics form (name, email, title, category). No skills/goals (managed elsewhere). */
export function MemberForm({ categories, initial, isSaving = false, errors, submitLabel = "Add member", onSubmit, onCancel }: MemberFormProps) {
  const [values, setValues] = useState<MemberFormValues>({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    title: initial?.title ?? "",
    category_key: initial?.category_key ?? "",
  })
  const fieldErr = (n: string) => errors?.[n]?.[0]
  const set = (patch: Partial<MemberFormValues>) => setValues((v) => ({ ...v, ...patch }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim() || null,
      title: values.title.trim() || null,
      category_key: values.category_key || null,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="m-name">Full name *</Label>
          <Input id="m-name" value={values.name} onChange={(e) => set({ name: e.target.value })}
            className={cn("h-11", fieldErr("name") && "border-destructive")} placeholder="e.g. David Kim" />
          {fieldErr("name") && <p className="text-sm text-destructive">{fieldErr("name")}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="m-title">Job title</Label>
          <Input id="m-title" value={values.title} onChange={(e) => set({ title: e.target.value })} className="h-11" placeholder="e.g. Operations Manager" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="m-email">Email</Label>
          <Input id="m-email" type="email" value={values.email} onChange={(e) => set({ email: e.target.value })}
            className={cn("h-11", fieldErr("email") && "border-destructive")} placeholder="name@example.com" />
          {fieldErr("email") ? <p className="text-sm text-destructive">{fieldErr("email")}</p> : <p className="text-xs text-muted-foreground">Required before sending an invite.</p>}
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={values.category_key || NONE} onValueChange={(v) => set({ category_key: v === NONE ? "" : v })}>
            <SelectTrigger className="h-11"><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>No category</SelectItem>
              {categories.map((c) => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Private leader-only label.</p>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button type="submit" disabled={isSaving || !values.name.trim()} className="pm-gradient pm-button-shadow font-semibold">
          {isSaving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  )
}
