"use client"

import { useEffect, useState } from "react"
import { ArrowRight, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

export interface CoreInfoValues {
  business_name: string
  title: string
  phone: string
  location: string
  website: string
}

interface CoreInfoStepProps {
  leaderName: string
  initialValues: CoreInfoValues
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  error?: string | null
  onContinue: (values: CoreInfoValues) => void
}

const FIELDS: { name: keyof CoreInfoValues; label: string; placeholder: string; type?: string }[] = [
  { name: "business_name", label: "Business / Practice Name", placeholder: "e.g. 2PM Coaching" },
  { name: "title", label: "Your Title", placeholder: "e.g. Founder" },
  { name: "phone", label: "Phone", placeholder: "e.g. +1 555 0100" },
  { name: "location", label: "Location", placeholder: "e.g. New York, NY" },
  { name: "website", label: "Website", placeholder: "https://...", type: "url" },
]

/** Onboarding Step 1 — business/practice identity (maps to leader/profile). */
export function CoreInfoStep({
  leaderName,
  initialValues,
  isSaving = false,
  errors,
  error,
  onContinue,
}: CoreInfoStepProps) {
  const [values, setValues] = useState<CoreInfoValues>(initialValues)
  useEffect(() => setValues(initialValues), [initialValues])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onContinue(values)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <h2 className="text-xl font-bold text-foreground">Step 1 — Core Information</h2>
        <p className="text-sm text-muted-foreground">Tell us about you and your business.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="leaderName">Leader Name</Label>
        <Input id="leaderName" value={leaderName} disabled className="h-12 bg-muted/50" />
      </div>

      {FIELDS.map((field) => {
        const fieldErr = errors?.[field.name]?.[0]
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
              id={field.name}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              value={values[field.name]}
              onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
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
          {isSaving ? "Saving..." : "Continue"}
          {!isSaving && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </form>
  )
}
