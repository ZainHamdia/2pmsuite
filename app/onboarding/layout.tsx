import { AuthProvider } from "@/src/contexts/auth-context"

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
