"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { InquiryForm, InquiryList } from "./components"
import { useCoachInquiriesViewModel } from "@/src/core/viewmodels/coach-inquiries.viewmodel"
import { useAuth } from "@/src/contexts/auth-context"

export default function CoachingPage() {
  const vm = useCoachInquiriesViewModel()
  const { user } = useAuth()

  useEffect(() => {
    vm.loadInquiries()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const handleSubmit = async (message: string) => {
    const ok = await vm.submit({ message, source_page: "/dashboard/coaching" })
    if (ok) toast.success("Sent to your coach.")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Coaching</h1>
        <p className="mt-1 text-muted-foreground">Reach out to your coach and track your conversations.</p>
      </div>

      <InquiryForm onSubmit={handleSubmit} isSubmitting={vm.state.isSubmitting} leaderName={user?.name} />

      {vm.state.isLoading ? (
        <div className="space-y-3">
          <div className="skeleton h-24 rounded-2xl" />
          <div className="skeleton h-24 rounded-2xl" />
        </div>
      ) : (
        <InquiryList inquiries={vm.state.inquiries} />
      )}
    </div>
  )
}
