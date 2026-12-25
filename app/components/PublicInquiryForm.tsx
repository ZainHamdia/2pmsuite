"use client"

import { useState } from "react"
import { Loader2, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { CreatePublicInquiryRequest } from "@/src/core/types/coaching/inquiry"

interface PublicInquiryFormProps {
  /** Returns true on success (form clears). */
  onSubmit: (req: CreatePublicInquiryRequest) => Promise<boolean> | boolean
  isSubmitting?: boolean
  /** Server-side error (e.g. 422 message). */
  error?: string | null
  errors?: Record<string, string[]> | null
}

const empty = { name: "", email: "", phone: "", company: "", message: "" }

/** Public coaching inquiry form (landing). Email OR phone required. */
export function PublicInquiryForm({ onSubmit, isSubmitting = false, error, errors }: PublicInquiryFormProps) {
  const [v, setV] = useState(empty)
  const [contactErr, setContactErr] = useState<string | null>(null)
  const set = (patch: Partial<typeof empty>) => setV((s) => ({ ...s, ...patch }))
  const fieldErr = (n: string) => errors?.[n]?.[0]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!v.name.trim() || !v.message.trim()) return
    if (!v.email.trim() && !v.phone.trim()) {
      setContactErr("Please provide an email or a phone number so we can reach you.")
      return
    }
    setContactErr(null)
    const ok = await onSubmit({
      name: v.name.trim(),
      email: v.email.trim() || null,
      phone: v.phone.trim() || null,
      company: v.company.trim() || null,
      message: v.message.trim(),
      source_page: "/",
    })
    if (ok) setV(empty)
  }

  return (
    <Card>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pi-name">Name <span className="text-destructive">*</span></Label>
              <Input id="pi-name" value={v.name} onChange={(e) => set({ name: e.target.value })}
                className={cn(fieldErr("name") && "border-destructive")} placeholder="Your name" />
              {fieldErr("name") && <p className="text-sm text-destructive">{fieldErr("name")}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="pi-company">Company</Label>
              <Input id="pi-company" value={v.company} onChange={(e) => set({ company: e.target.value })} placeholder="Optional" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pi-email">Email</Label>
              <Input id="pi-email" type="email" value={v.email} onChange={(e) => set({ email: e.target.value })}
                className={cn((fieldErr("email") || contactErr) && "border-destructive")} placeholder="your@email.com" />
              {fieldErr("email") && <p className="text-sm text-destructive">{fieldErr("email")}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="pi-phone">Phone</Label>
              <Input id="pi-phone" value={v.phone} onChange={(e) => set({ phone: e.target.value })}
                className={cn((fieldErr("phone") || contactErr) && "border-destructive")} placeholder="+1 555 555 0123" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Provide an email or a phone number.</p>

          <div className="space-y-2">
            <Label htmlFor="pi-message">Message <span className="text-destructive">*</span></Label>
            <Textarea id="pi-message" value={v.message} onChange={(e) => set({ message: e.target.value })}
              placeholder="How can we help?" className="min-h-[120px] resize-none" />
          </div>

          {(contactErr || error) && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
              <p className="text-sm text-foreground">{contactErr || error}</p>
            </div>
          )}

          <Button type="submit" disabled={isSubmitting || !v.name.trim() || !v.message.trim()} className="w-full pm-gradient pm-button-shadow gap-2">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Sending..." : "Send message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
