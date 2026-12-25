"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import {
  PlanInputsForm,
  EMPTY_PLAN_INPUTS,
  PlanBoard,
  CheckInDialog,
  RegeneratePanel,
  PlanVersionsList,
  YearEndBanner,
  type PlanInputsValues,
} from "./components"
import { useBusinessPlanViewModel } from "@/src/core/viewmodels/business-plan.viewmodel"
import {
  objectivesByQuarter,
  type CheckInRequest,
  type GeneratePlanRequest,
  type Quarter,
} from "@/src/core/types/business/plan"

const toRequest = (v: PlanInputsValues): GeneratePlanRequest => ({
  cycle_label: v.cycle_label || null,
  cycle_start_date: v.cycle_start_date || null,
  cycle_end_date: v.cycle_end_date || null,
  growth_priorities: v.growth_priorities || null,
  capacity_priorities: v.capacity_priorities || null,
  constraints: v.constraints || null,
  annual_objectives: v.annual_objectives.split("\n").map((s) => s.trim()).filter(Boolean),
})

export default function PlanningPage() {
  const vm = useBusinessPlanViewModel()
  const [inputs, setInputs] = useState<PlanInputsValues>(EMPTY_PLAN_INPUTS)
  const [checkInQuarter, setCheckInQuarter] = useState<Quarter | null>(null)

  useEffect(() => {
    vm.loadCurrent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const plan = vm.state.plan
  const grouped = useMemo(() => objectivesByQuarter(plan?.active_version ?? null), [plan])

  const handleGenerate = async () => {
    const ok = await vm.generate(toRequest(inputs))
    if (ok) toast.success("Business plan generated.")
  }

  const handleCheckIn = async (values: CheckInRequest) => {
    if (!plan) return
    const ok = await vm.submitCheckIn(plan.id, values)
    if (ok) {
      setCheckInQuarter(null)
      toast.success("Check-in submitted.")
    }
  }

  const handleRegenerate = async (summary: string) => {
    if (!plan) return
    const ok = await vm.regenerate(plan.id, summary)
    if (ok) toast.success("Plan regenerated.")
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href="/dashboard/business" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Business
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Business Planning</h1>
        <p className="text-sm text-muted-foreground">Generate a flexible-cycle operating plan organized by quarter.</p>
      </div>

      {plan?.status === "active" && <YearEndBanner />}

      <PlanInputsForm
        values={inputs}
        onChange={setInputs}
        onGenerate={handleGenerate}
        isGenerating={vm.state.isGenerating}
        error={vm.state.generateError}
        hasPlan={!!plan}
      />

      {plan && (
        <>
          <PlanBoard plan={plan} onCheckIn={setCheckInQuarter} />
          <RegeneratePanel onRegenerate={handleRegenerate} isRegenerating={vm.state.isRegenerating} error={vm.state.regenerateError} />
          <PlanVersionsList versions={plan.versions} />
        </>
      )}

      <CheckInDialog
        open={!!checkInQuarter}
        onOpenChange={(o) => !o && setCheckInQuarter(null)}
        quarter={checkInQuarter}
        objectives={checkInQuarter ? grouped[checkInQuarter] : []}
        isSaving={vm.state.isCheckingIn}
        onSubmit={handleCheckIn}
      />
    </div>
  )
}
