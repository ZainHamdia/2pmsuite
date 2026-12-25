import { Suspense } from "react"
import Image from "next/image"
import { Loader2 } from "lucide-react"
import { InviteRegisterForm } from "./components"

/** Invite acceptance bridge (team-member account creation). NOT a team-member portal. */
export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4 py-10 dark:bg-background">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Image src="/logo.png" alt="2PM Logo" width={48} height={48} className="mx-auto object-contain" />
          <h1 className="mt-3 text-2xl font-bold text-foreground">Accept your invite</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create your account to join your team on 2PM Suite.</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <Suspense fallback={<div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}>
            <InviteRegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
