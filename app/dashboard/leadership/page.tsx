"use client"

import { useEffect } from "react"
import { useLeadershipAssessmentViewModel } from "@/src/core/viewmodels/leadership-assessment.viewmodel"
import { usePartnersViewModel } from "@/src/core/viewmodels/partners.viewmodel"
import { useLeadershipGoalsViewModel } from "@/src/core/viewmodels/leadership-goals.viewmodel"
import { LeadershipNavCards, AssessmentSummaryCard, PartnersSummaryCard, GoalsSection } from "./components"

export default function LeadershipPage() {
  const assessmentVm = useLeadershipAssessmentViewModel()
  const partnersVm = usePartnersViewModel()
  const goalsVm = useLeadershipGoalsViewModel()

  useEffect(() => {
    assessmentVm.loadResult()
    partnersVm.load()
    goalsVm.loadGoals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Leadership</h1>
        <p className="mt-1 text-muted-foreground">Assess and develop your leadership style for maximum impact</p>
      </div>

      <LeadershipNavCards />

      <AssessmentSummaryCard result={assessmentVm.state.result} isLoading={assessmentVm.state.isLoading} />

      <PartnersSummaryCard partners={partnersVm.state.partners} isLoading={partnersVm.state.isLoading} />

      <GoalsSection goals={goalsVm.state.goals} />
    </div>
  )
}
