"use client"

import Link from "next/link"
import Image from "next/image"
import { SignupForm } from "./SignupForm"

/** Signup card: brand header, heading, form, and footer link. */
export function SignupCard() {
  return (
    <div className="w-full max-w-[480px] rounded-2xl border border-border bg-card p-8 shadow-pm">
      <div className="mb-6 flex flex-col items-center gap-2">
        <Image src="/logo.png" alt="2PM Logo" width={64} height={64} className="object-contain" />
        <h1 className="text-[28px] font-bold leading-none text-primary pm-text-glow">2PM</h1>
        <p className="text-xs font-medium tracking-wider text-muted-foreground">Practice Excellence</p>
      </div>

      <div className="mb-6 text-center">
        <h2 className="text-[22px] font-bold text-foreground">Create your account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Start your leadership journey with 2PM</p>
      </div>

      <SignupForm />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
