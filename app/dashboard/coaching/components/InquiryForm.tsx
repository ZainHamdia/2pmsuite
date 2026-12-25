"use client"

import { useState } from "react"
import { Send, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface InquiryFormProps {
  onSubmit: (message: string) => void
  isSubmitting?: boolean
  error?: string | null
  leaderName?: string
}

/** Logged-in leader inquiry form — message only (identity comes from the token). */
export function InquiryForm({ onSubmit, isSubmitting = false, error, leaderName }: InquiryFormProps) {
  const [message, setMessage] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return
    onSubmit(message.trim())
    setMessage("")
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Message your coach</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {leaderName ? `Sending as ${leaderName}.` : "We'll reach out using your account details."} Angie will follow up.
      </p>

      <div className="mt-4 space-y-2">
        <Label htmlFor="inquiry-message">What do you need help with?</Label>
        <Textarea
          id="inquiry-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. I'd like help preparing for my Q3 leadership plan."
        />
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      <Button type="submit" disabled={isSubmitting || !message.trim()} className="mt-4 h-11 gap-2 pm-gradient pm-button-shadow font-semibold">
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {isSubmitting ? "Sending..." : "Send to coach"}
      </Button>
    </form>
  )
}
