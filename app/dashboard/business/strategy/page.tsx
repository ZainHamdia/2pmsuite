"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  StrategyTargetsForm,
  EMPTY_STRATEGY_TARGETS,
  RoadmapTimeline,
  GenerateStrategyCard,
  RegenerateStrategyCard,
  StrategyVersionsList,
  type StrategyTargetsValues,
} from "./components"
import { useBusinessStrategyViewModel } from "@/src/core/viewmodels/business-strategy.viewmodel"
import type { GenerateStrategyRequest } from "@/src/core/types/business/strategy"

const toRequest = (v: StrategyTargetsValues): GenerateStrategyRequest => ({
  summary: v.summary || null,
  milestones: [
    { period: "years_2_3", title: v.years_2_3_title || null, description: v.years_2_3_desc || null },
    { period: "years_4_5", title: v.years_4_5_title || null, description: v.years_4_5_desc || null },
  ],
})

export default function StrategyPage() {
  const vm = useBusinessStrategyViewModel()
  const [targets, setTargets] = useState<StrategyTargetsValues>(EMPTY_STRATEGY_TARGETS)

  useEffect(() => {
    vm.load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const strategy = vm.state.strategy

  const handleGenerate = async () => {
    const ok = await vm.generate(toRequest(targets))
    if (ok) toast.success("5-year strategy generated.")
  }
  const handleRegenerate = async () => {
    const ok = await vm.regenerate(toRequest(targets))
    if (ok) toast.success("Strategy regenerated.")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard/business" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Business
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">5-Year Strategy</h1>
        <p className="text-sm text-muted-foreground">A long-range roadmap anchored to your active business plan.</p>
      </div>

      {strategy?.status === "needs_review" && (
        <RegenerateStrategyCard onRegenerate={handleRegenerate} isRegenerating={vm.state.isRegenerating} error={vm.state.regenerateError} />
      )}

      <StrategyTargetsForm
        values={targets}
        onChange={setTargets}
        onGenerate={handleGenerate}
        isGenerating={vm.state.isGenerating}
        error={vm.state.generateError}
        hasStrategy={!!strategy}
      />

      {vm.state.isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : strategy?.active_version ? (
        <>
          <RoadmapTimeline version={strategy.active_version} />
          <StrategyVersionsList versions={strategy.versions} />
        </>
      ) : (
        <GenerateStrategyCard canGenerate={vm.state.hasActivePlan} />
      )}
    </div>
  )
}
