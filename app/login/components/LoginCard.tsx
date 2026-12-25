"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { LoginForm } from "./LoginForm"
import { ForgotPasswordDialog } from "./ForgotPasswordDialog"

/** Login card: brand header, heading, form, and footer link. */
export function LoginCard() {
  const [forgotOpen, setForgotOpen] = useState(false)

  return (
    <div className="w-full max-w-[480px] rounded-2xl border border-border bg-card p-8 shadow-pm">
      <div className="mb-6 flex flex-col items-center gap-2">
        <Image src="/logo.png" alt="2PM Logo" width={64} height={64} className="object-contain" />
        <h1 className="text-[28px] font-bold leading-none text-primary pm-text-glow">2PM</h1>
        <p className="text-xs font-medium tracking-wider text-muted-foreground">Practice Excellence</p>
      </div>

      <div className="mb-6 text-center">
        <h2 className="text-[22px] font-bold text-foreground">Welcome back</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to continue your leadership journey
        </p>
      </div>

      <LoginForm onForgotPassword={() => setForgotOpen(true)} />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>

      <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  )
}
