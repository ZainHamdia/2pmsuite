"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  ProfileSummaryCard,
  BusinessNavCards,
  BUSINESS_NAV_ICONS,
  QuickActions,
  EditBusinessDetailsDialog,
  type BusinessNavCard,
  type NavCardStatus,
} from "./components"
import { useBusinessProfileViewModel, type BusinessSections } from "@/src/core/viewmodels/business-profile.viewmodel"
import type { BusinessProfile, UpdateProfileRequest } from "@/src/core/types/business/business"

const statusTone = (s: string | null): NavCardStatus => {
  switch (s) {
    case "active": return { label: "Active", tone: "active" }
    case "needs_review": return { label: "Needs review", tone: "review" }
    case "draft": return { label: "Draft", tone: "set" }
    default: return { label: "Not started", tone: "empty" }
  }
}

function buildNavCards(profile: BusinessProfile | null, sections: BusinessSections | null): BusinessNavCard[] {
  const modelName = profile?.business_model?.name
  return [
    { id: "vision-brand", title: "Vision & Brand", description: "Your vision and brand statements", href: "/dashboard/business/vision-brand", icon: BUSINESS_NAV_ICONS.Lightbulb, status: sections?.visionBrandSet ? { label: "Set", tone: "set" } : { label: "Not set", tone: "empty" } },
    { id: "business-model", title: "Business Model", description: "Model, meetings & committees", href: "/dashboard/business/business-model", icon: BUSINESS_NAV_ICONS.Settings, status: modelName ? { label: modelName, tone: "set" } : { label: "Not set", tone: "empty" } },
    { id: "planning", title: "Business Planning", description: "Operating plan by quarter", href: "/dashboard/business/planning", icon: BUSINESS_NAV_ICONS.Target, status: statusTone(sections?.planStatus ?? null) },
    { id: "strategy", title: "5-Year Strategy", description: "Long-range roadmap", href: "/dashboard/business/strategy", icon: BUSINESS_NAV_ICONS.TrendingUp, status: statusTone(sections?.strategyStatus ?? null) },
  ]
}

export default function BusinessPage() {
  const vm = useBusinessProfileViewModel()
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    vm.load()
    vm.loadSections()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (vm.state.error) toast.error(vm.state.error)
  }, [vm.state.error])

  const handleSave = async (values: UpdateProfileRequest) => {
    const ok = await vm.updateProfile(values)
    if (ok) {
      setEditOpen(false)
      toast.success("Business details saved.")
    }
  }

  if (vm.state.isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-32 rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Business</h1>
        <p className="mt-1 text-muted-foreground">Your business strategy, planning, and growth.</p>
      </div>

      <ProfileSummaryCard businessName={vm.state.businessName} profile={vm.state.profile} onEdit={() => setEditOpen(true)} />
      <BusinessNavCards cards={buildNavCards(vm.state.profile, vm.state.sections)} />
      <QuickActions />

      <EditBusinessDetailsDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        profile={vm.state.profile}
        isSaving={vm.state.isSaving}
        errors={vm.state.validationErrors}
        onSubmit={handleSave}
      />
    </div>
  )
}
