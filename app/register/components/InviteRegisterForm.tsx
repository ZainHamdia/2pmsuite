"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Eye, EyeOff, ArrowRight, AlertCircle, MailWarning } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useInviteRegisterViewModel } from "../viewmodels/invite-register.viewmodel"

type FieldName = "name" | "email" | "password" | "password_confirmation"

/** Invite acceptance form. Reads invite_token + email from the query (must be under <Suspense>). */
export function InviteRegisterForm() {
  const params = useSearchParams()
  const inviteToken = params.get("invite_token") ?? ""
  const emailParam = params.get("email") ?? ""
  const { state, submit, clearErrors } = useInviteRegisterViewModel()
  const [showPw, setShowPw] = useState(false)
  const [form, setForm] = useState({ name: "", email: emailParam, password: "", password_confirmation: "" })
  const [localErrors, setLocalErrors] = useState<Partial<Record<FieldName, string>>>({})

  if (!inviteToken) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-warning/15">
          <MailWarning className="h-6 w-6 text-warning" />
        </div>
        <p className="font-semibold text-foreground">Invalid or missing invite link</p>
        <p className="mt-1 text-sm text-muted-foreground">Please open the invite link from your email, or contact the person who invited you.</p>
        <Button asChild variant="outline" className="mt-4"><Link href="/login">Back to login</Link></Button>
      </div>
    )
  }

  const fieldErr = (n: FieldName) => localErrors[n] || state.validationErrors?.[n]?.[0]
  const tokenErr = state.validationErrors?.invite_token?.[0]
  const banner = state.error && !state.validationErrors ? state.error : tokenErr

  const change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (localErrors[name as FieldName]) setLocalErrors((p) => ({ ...p, [name]: undefined }))
    if (state.error || state.validationErrors) clearErrors()
  }

  const validate = () => {
    const next: Partial<Record<FieldName, string>> = {}
    if (!form.name.trim()) next.name = "Your name is required"
    if (!form.email.trim()) next.email = "Email is required"
    if (!form.password) next.password = "Password is required"
    else if (form.password.length < 8) next.password = "Password must be at least 8 characters"
    if (form.password_confirmation !== form.password) next.password_confirmation = "Passwords do not match"
    setLocalErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    await submit({ ...form, invite_token: inviteToken })
  }

  const ErrText = ({ name }: { name: FieldName }) => {
    const m = fieldErr(name)
    return m ? <p className="flex items-center gap-1 text-sm text-destructive"><AlertCircle className="h-4 w-4" />{m}</p> : null
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {banner && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{banner}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" value={form.name} onChange={change} placeholder="Enter your full name" className={cn("h-12", fieldErr("name") && "border-destructive")} />
        <ErrText name="name" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" className={cn("h-12", fieldErr("email") && "border-destructive")} />
        <ErrText name="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input id="password" name="password" type={showPw ? "text" : "password"} value={form.password} onChange={change} placeholder="Create a password" className={cn("h-12 pr-10", fieldErr("password") && "border-destructive")} />
          <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}>
            {showPw ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
          </Button>
        </div>
        <ErrText name="password" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password_confirmation">Confirm password</Label>
        <Input id="password_confirmation" name="password_confirmation" type={showPw ? "text" : "password"} value={form.password_confirmation} onChange={change} placeholder="Re-enter your password" className={cn("h-12", fieldErr("password_confirmation") && "border-destructive")} />
        <ErrText name="password_confirmation" />
      </div>

      <Button type="submit" disabled={state.isLoading} className="h-12 w-full gap-2 pm-gradient pm-button-shadow text-base font-semibold">
        {state.isLoading ? "Creating account..." : <>Accept invite <ArrowRight className="h-5 w-5" /></>}
      </Button>
    </form>
  )
}
