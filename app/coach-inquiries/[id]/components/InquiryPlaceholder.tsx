"use client"

import Link from "next/link"
import Image from "next/image"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Generic placeholder shown when the inquiry can't be resolved (logged out / not found). */
export function InquiryPlaceholder() {
  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center">
      <Image src="/logo.png" alt="2PM Logo" width={48} height={48} className="mx-auto object-contain" />
      <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <Mail className="h-6 w-6 text-primary" />
      </div>
      <h1 className="mt-4 text-lg font-semibold text-foreground">Check your email reply</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        Please check your email for your coach&apos;s reply, or sign in to view your inquiries. If you need help, contact support.
      </p>
      <div className="mt-5 flex justify-center gap-2">
        <Button asChild variant="outline"><Link href="/login">Sign in</Link></Button>
        <Button asChild className="pm-gradient pm-button-shadow font-semibold"><Link href="/">Back to 2PM</Link></Button>
      </div>
    </div>
  )
}
