"use client"

import { useState } from "react"
import { Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useSignupViewModel } from "../viewmodels/signup.viewmodel"

type FieldName = "name" | "email" | "password" | "password_confirmation"

/**
 * Signup form. Confirm Password is added (design omits it; the register API
 * requires password_confirmation). Field state local; submission via ViewModel.
 */
export function SignupForm() {
  const { state, register, clearErrors } = useSignupViewModel()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  })
  const [localErrors, setLocalErrors] = useState<Partial<Record<FieldName, string>>>({})

  const fieldError = (name: FieldName) =>
    localErrors[name] || state.validationErrors?.[name]?.[0]
  const showBanner = state.error && !state.validationErrors

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (localErrors[name as FieldName]) {
      setLocalErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    if (state.error || state.validationErrors) clearErrors()
  }

  const validate = (): boolean => {
    const next: Partial<Record<FieldName, string>> = {}
    if (!formData.name.trim()) next.name = "Full name is required"
    if (!formData.email.trim()) next.email = "Email is required"
    if (!formData.password) next.password = "Password is required"
    else if (formData.password.length < 8) next.password = "Password must be at least 8 characters"
    if (formData.password_confirmation !== formData.password) {
      next.password_confirmation = "Passwords do not match"
    }
    setLocalErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    await register(formData)
  }

  const errorText = (name: FieldName) => {
    const msg = fieldError(name)
    return msg ? (
      <p className="flex items-center gap-1 text-sm text-destructive">
        <AlertCircle className="h-4 w-4" />
        {msg}
      </p>
    ) : null
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {showBanner && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{state.error}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={handleChange}
          className={cn("h-12", fieldError("name") && "border-destructive")}
        />
        {errorText("name")}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          className={cn("h-12", fieldError("email") && "border-destructive")}
        />
        {errorText("email")}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            className={cn("h-12 pr-10", fieldError("password") && "border-destructive")}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        {errorText("password")}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password_confirmation">Confirm Password</Label>
        <div className="relative">
          <Input
            id="password_confirmation"
            name="password_confirmation"
            type={showConfirm ? "text" : "password"}
            placeholder="Re-enter your password"
            value={formData.password_confirmation}
            onChange={handleChange}
            className={cn("h-12 pr-10", fieldError("password_confirmation") && "border-destructive")}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent"
            onClick={() => setShowConfirm((s) => !s)}
            aria-label={showConfirm ? "Hide password" : "Show password"}
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Eye className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        {errorText("password_confirmation")}
      </div>

      <Button
        type="submit"
        className="h-12 w-full gap-2 pm-gradient pm-button-shadow text-base font-semibold"
        disabled={state.isLoading}
      >
        {state.isLoading ? (
          "Creating account..."
        ) : (
          <>
            Create Account
            <ArrowRight className="h-5 w-5" />
          </>
        )}
      </Button>
    </form>
  )
}
