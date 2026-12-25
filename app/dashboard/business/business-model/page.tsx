"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { ModelSelector, ModelContentPanels } from "./components"
import { useBusinessProfileViewModel } from "@/src/core/viewmodels/business-profile.viewmodel"

export default function BusinessModelPage() {
  const vm = useBusinessProfileViewModel()
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    vm.load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const savedId = vm.state.profile?.business_model_id ?? null
  // Sync the dropdown to the saved model once the profile loads.
  useEffect(() => {
    setSelectedId(savedId)
  }, [savedId])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const selected = vm.state.models.find((m) => m.id === selectedId) ?? null

  const handleSave = async () => {
    if (selectedId == null) return
    const ok = await vm.updateProfile({ business_model_id: selectedId })
    if (ok) toast.success("Business model saved.")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/dashboard/business" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Business
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Business Model & Processes</h1>
        <p className="text-sm text-muted-foreground">Select your model to see recommended meetings and committees.</p>
      </div>

      {vm.state.isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <>
          <ModelSelector
            models={vm.state.models}
            selectedId={selectedId}
            onChange={setSelectedId}
            onSave={handleSave}
            isSaving={vm.state.isSaving}
            dirty={selectedId !== savedId}
          />
          <ModelContentPanels model={selected} />
        </>
      )}
    </div>
  )
}
