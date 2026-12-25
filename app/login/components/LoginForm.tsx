"use client"

import { useState } from "react"
import { Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useLoginViewModel } from "../viewmodels/login.viewmodel"

interface LoginFormProps {
  onForgotPassword: () => void
}

/** Login form — field state local; submission/errors via the login ViewModel. */
export function LoginForm({ onForgotPassword }: LoginFormProps) {
  const { state, login, clearErrors } = useLoginViewModel()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: "", password: "" })

  const fieldError = (name: string) => state.validationErrors?.[name]?.[0]
  const showBanner = state.error && !state.validationErrors

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (state.error || state.validationErrors) clearErrors()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(formData)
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
        {fieldError("email") && (
          <p className="flex items-center gap-1 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {fieldError("email")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <button type="button" onClick={onForgotPassword} className="text-sm text-primary hover:underline">
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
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
        {fieldError("password") && (
          <p className="flex items-center gap-1 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {fieldError("password")}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="h-12 w-full gap-2 pm-gradient pm-button-shadow text-base font-semibold"
        disabled={state.isLoading}
      >
        {state.isLoading ? (
          "Signing in..."
        ) : (
          <>
            Sign In
            <ArrowRight className="h-5 w-5" />
          </>
        )}
      </Button>
    </form>
  )
}
