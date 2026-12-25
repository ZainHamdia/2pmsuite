"use client"

import { useState } from "react"
import { Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useForgotPasswordViewModel } from "../viewmodels/forgot-password.viewmodel"

interface ForgotPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Forgot-password dialog (themed, not in the design). The backend returns the
 * same success message whether the email exists or not.
 */
export function ForgotPasswordDialog({ open, onOpenChange }: ForgotPasswordDialogProps) {
  const { state, submit, reset } = useForgotPasswordViewModel()
  const [email, setEmail] = useState("")

  const fieldError = state.validationErrors?.email?.[0]

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setEmail("")
      reset()
    }
    onOpenChange(next)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await submit(email)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            {state.sent ? (
              <CheckCircle2 className="h-7 w-7 text-primary" />
            ) : (
              <Mail className="h-7 w-7 text-primary" />
            )}
          </div>
          <DialogTitle className="text-center text-xl">
            {state.sent ? "Check your email" : "Reset your password"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {state.sent
              ? "If that email exists, a password reset link has been sent."
              : "Enter your account email and we'll send you a reset link."}
          </DialogDescription>
        </DialogHeader>

        {state.sent ? (
          <Button
            className="h-12 w-full pm-gradient pm-button-shadow text-base font-semibold"
            onClick={() => handleOpenChange(false)}
          >
            Done
          </Button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {state.error && !fieldError && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
                <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
                <p className="text-sm text-foreground">{state.error}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="forgot-email">Email</Label>
              <Input
                id="forgot-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn("h-12", fieldError && "border-destructive")}
              />
              {fieldError && (
                <p className="flex items-center gap-1 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  {fieldError}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="h-12 w-full gap-2 pm-gradient pm-button-shadow text-base font-semibold"
              disabled={state.isLoading}
            >
              {state.isLoading ? (
                "Sending..."
              ) : (
                <>
                  Send reset link
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
