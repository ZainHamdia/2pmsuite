"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { MemberForm } from "./components"
import { useTeamMemberViewModel } from "@/src/core/viewmodels/team-member.viewmodel"
import type { CreateMemberRequest } from "@/src/core/types/team/team"

export default function AddTeamMemberPage() {
  const router = useRouter()
  const vm = useTeamMemberViewModel()

  useEffect(() => {
    vm.loadCategories()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = async (data: CreateMemberRequest) => {
    const member = await vm.create(data)
    if (member) {
      toast.success("Team member added.")
      router.push("/dashboard/team")
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/dashboard/team" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Team
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Add New Team Member</h1>
        <p className="text-sm text-muted-foreground">Create the member, then assign goals and send an invite from their profile.</p>
      </div>

      <MemberForm
        categories={vm.state.categories}
        isSaving={vm.state.isSaving}
        errors={vm.state.validationErrors}
        onSubmit={onSubmit}
        onCancel={() => router.push("/dashboard/team")}
      />
    </div>
  )
}
