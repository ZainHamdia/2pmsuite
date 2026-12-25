import { Suspense } from "react"
import { ResetPasswordCard } from "./components"

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-4 dark:bg-background">
      <Suspense fallback={null}>
        <ResetPasswordCard />
      </Suspense>
    </div>
  )
}
