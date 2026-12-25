"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { VisionBrandInputs, VisionBrandOutput } from "./components"
import { useBusinessVisionBrandViewModel } from "@/src/core/viewmodels/business-vision-brand.viewmodel"
import type { VisionBrandInputValues } from "@/src/core/types/business/vision-brand"

const EMPTY_INPUTS: VisionBrandInputValues = { industry: "", target_customer: "", outcomes: "", core_values: "" }

export default function VisionBrandPage() {
  const vm = useBusinessVisionBrandViewModel()
  const [inputs, setInputs] = useState<VisionBrandInputValues>(EMPTY_INPUTS)

  useEffect(() => {
    vm.loadStatement()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const handleGenerate = async () => {
    const ok = await vm.generate(inputs)
    if (ok) toast.success("Vision & brand generated.")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard/business" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Business
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Vision & Brand</h1>
        <p className="text-sm text-muted-foreground">Generate your business vision and brand statements.</p>
      </div>

      <VisionBrandInputs
        values={inputs}
        onChange={setInputs}
        onGenerate={handleGenerate}
        isGenerating={vm.state.isGenerating}
        error={vm.state.generateError}
        hasStatement={!!vm.state.statement}
      />
      <VisionBrandOutput statement={vm.state.statement} />
    </div>
  )
}
