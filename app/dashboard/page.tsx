"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  DashboardGreeting,
  RecommendedActionCard,
  OnboardingWidget,
  AssessmentWidget,
  GoalsWidget,
  TrainingWidget,
  BusinessPlanWidget,
  TeamWidget,
  CoachingWidget,
} from "./components"
import { useDashboardViewModel } from "@/src/core/viewmodels/dashboard.viewmodel"

export default function DashboardPage() {
  const vm = useDashboardViewModel()
  const router = useRouter()

  useEffect(() => {
    vm.load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Web app is leader-only; send any non-leader away.
    if (vm.state.notLeader) router.replace("/login")
  }, [vm.state.notLeader, router])

  if (vm.state.isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-24 rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      </div>
    )
  }

  const s = vm.state
  return (
    <div className="space-y-6">
      <DashboardGreeting name={s.user?.name} />
      <RecommendedActionCard action={s.recommendedAction} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <OnboardingWidget onboarding={s.onboarding} />
        <AssessmentWidget result={s.assessment} />
        <GoalsWidget progress={s.goalsProgress} goals={s.goals} />
        <TrainingWidget progress={s.training} />
        <BusinessPlanWidget plan={s.plan} />
        <TeamWidget team={s.team} />
        <CoachingWidget inquiries={s.inquiries} />
      </div>
    </div>
  )
}
