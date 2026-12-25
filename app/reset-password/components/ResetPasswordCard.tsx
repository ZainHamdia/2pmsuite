"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResetPasswordForm } from "./ResetPasswordForm"

/** Reads token/email from the reset link and renders the form (or an invalid-link state). */
export function ResetPasswordCard() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const email = searchParams.get("email") ?? ""
  const isValidLink = Boolean(token && email)

  return (
    <div className="w-full max-w-[480px] rounded-2xl border border-border bg-card p-8 shadow-pm">
      <div className="mb-6 flex flex-col items-center gap-2">
        <Image src="/logo.png" alt="2PM Logo" width={64} height={64} className="object-contain" />
        <h1 className="text-[28px] font-bold leading-none text-primary pm-text-glow">2PM</h1>
        <p className="text-xs font-medium tracking-wider text-muted-foreground">Practice Excellence</p>
      </div>

      {isValidLink ? (
        <>
          <div className="mb-6 text-center">
            <h2 className="text-[22px] font-bold text-foreground">Set a new password</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Resetting the password for <span className="font-medium text-foreground">{email}</span>
            </p>
          </div>
          <ResetPasswordForm token={token} email={email} />
        </>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-7 w-7 text-destructive" />
          </div>
          <h2 className="text-[22px] font-bold text-foreground">Invalid reset link</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            This password reset link is missing or invalid. Please request a new one from the login page.
          </p>
          <Button asChild className="mt-6 h-12 w-full pm-gradient pm-button-shadow text-base font-semibold">
            <Link href="/login">Back to login</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
