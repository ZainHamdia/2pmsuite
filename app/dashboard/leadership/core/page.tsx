"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/src/contexts/auth-context"
import { useLeaderProfileViewModel } from "@/src/core/viewmodels/leader-profile.viewmodel"
import { usePartnersViewModel } from "@/src/core/viewmodels/partners.viewmodel"
import { BusinessIdentityForm, PartnersManager, type BusinessIdentityValues } from "./components"

export default function CoreInformationPage() {
  const { user } = useAuth()
  const profileVm = useLeaderProfileViewModel()
  const partnersVm = usePartnersViewModel()

  useEffect(() => {
    profileVm.load()
    partnersVm.load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (profileVm.state.error) toast.error(profileVm.state.error)
  }, [profileVm.state.error])
  useEffect(() => {
    if (partnersVm.state.error) toast.error(partnersVm.state.error)
  }, [partnersVm.state.error])

  const initialValues = useMemo<BusinessIdentityValues>(
    () => ({
      business_name: profileVm.state.profile?.business_name ?? "",
      title: profileVm.state.profile?.title ?? "",
      phone: profileVm.state.profile?.phone ?? "",
      location: profileVm.state.profile?.location ?? "",
      website: profileVm.state.profile?.website ?? "",
    }),
    [profileVm.state.profile],
  )

  const handleSave = async (values: BusinessIdentityValues) => {
    const ok = await profileVm.save(values)
    if (ok) toast.success("Profile saved.")
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/leadership"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Leadership
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Core Information</h1>
        <p className="text-sm text-muted-foreground">Your business identity and partners.</p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 text-base font-semibold text-foreground">Business identity</h2>
        {profileVm.state.isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <BusinessIdentityForm
            leaderName={user?.name ?? ""}
            initialValues={initialValues}
            isSaving={profileVm.state.isSaving}
            errors={profileVm.state.validationErrors}
            onSave={handleSave}
          />
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <PartnersManager
          partners={partnersVm.state.partners}
          isLoading={partnersVm.state.isLoading}
          isSaving={partnersVm.state.isSaving}
          errors={partnersVm.state.validationErrors}
          onCreate={partnersVm.create}
          onUpdate={partnersVm.update}
          onDelete={partnersVm.remove}
        />
      </section>
    </div>
  )
}
