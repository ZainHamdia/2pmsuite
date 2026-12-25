"use client"

import { useEffect, useState } from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface BusinessIdentityValues {
  business_name: string
  title: string
  phone: string
  location: string
  website: string
}

interface BusinessIdentityFormProps {
  /** Read-only display name from the account (no Phase-2 endpoint updates it). */
  leaderName: string
  initialValues: BusinessIdentityValues
  isSaving?: boolean
  /** Field-keyed server validation errors. */
  errors?: Record<string, string[]> | null
  /** Optional general error/banner message. */
  error?: string | null
  onSave: (values: BusinessIdentityValues) => void
  /** Submit label; "Save changes" on dashboard, "Continue" in onboarding. */
  submitLabel?: string
}

const FIELDS: { name: keyof BusinessIdentityValues; label: string; placeholder: string; type?: string }[] = [
  { name: "business_name", label: "Business / Practice Name", placeholder: "e.g. 2PM Coaching" },
  { name: "title", label: "Your Title", placeholder: "e.g. Founder" },
  { name: "phone", label: "Phone", placeholder: "e.g. +1 555 0100" },
  { name: "location", label: "Location", placeholder: "e.g. New York, NY" },
  { name: "website", label: "Website", placeholder: "https://...", type: "url" },
]

/** Business/practice identity form mapped to the backend leader/profile fields. */
export function BusinessIdentityForm({
  leaderName,
  initialValues,
  isSaving = false,
  errors,
  error,
  onSave,
  submitLabel = "Save changes",
}: BusinessIdentityFormProps) {
  const [values, setValues] = useState<BusinessIdentityValues>(initialValues)

  useEffect(() => {
    setValues(initialValues)
  }, [initialValues])

  const handleChange = (name: keyof BusinessIdentityValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [name]: e.target.value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(values)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="leaderName">Leader Name</Label>
        <Input id="leaderName" value={leaderName} disabled className="h-12 bg-muted/50" />
        <p className="text-xs text-muted-foreground">Managed from your account.</p>
      </div>

      {FIELDS.map((field) => {
        const fieldErr = errors?.[field.name]?.[0]
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
              id={field.name}
              name={field.name}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={handleChange(field.name)}
              className={cn("h-12", fieldErr && "border-destructive")}
            />
            {fieldErr && (
              <p className="flex items-center gap-1 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                {fieldErr}
              </p>
            )}
          </div>
        )
      })}

      <div className="flex justify-end">
        <Button
          type="submit"
          className="h-11 gap-2 pm-gradient pm-button-shadow font-semibold"
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  )
}
