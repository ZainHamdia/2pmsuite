"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Users, ArrowRight, ArrowLeft, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { PartnerFormDialog } from "./PartnerFormDialog"
import { partnerRoleLabel, type CreatePartnerRequest, type Partner } from "@/src/core/types/leader/leader"

interface PartnersStepProps {
  partners: Partner[]
  isSaving?: boolean
  isCompleting?: boolean
  errors?: Record<string, string[]> | null
  onCreate: (values: CreatePartnerRequest) => Promise<boolean> | boolean
  onUpdate: (id: number, values: CreatePartnerRequest) => Promise<boolean> | boolean
  onDelete: (id: number) => Promise<boolean> | boolean
  onBack: () => void
  onContinue: () => void
}

/** Onboarding Step 2 — partner records (optional; can continue with none). */
export function PartnersStep({
  partners,
  isSaving = false,
  isCompleting = false,
  errors,
  onCreate,
  onUpdate,
  onDelete,
  onBack,
  onContinue,
}: PartnersStepProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Partner | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Partner | null>(null)

  const submit = async (values: CreatePartnerRequest) => {
    // Set sort_order so new partners append to the end and list order stays stable
    // (sort_order is optional on the backend — defaults to 0 — but we order explicitly).
    const ok = editing
      ? await onUpdate(editing.id, { ...values, sort_order: editing.sort_order })
      : await onCreate({ ...values, sort_order: partners.length })
    if (ok) setDialogOpen(false)
  }
  const confirmDelete = async () => {
    if (!deleteTarget) return
    const ok = await onDelete(deleteTarget.id)
    if (ok) setDeleteTarget(null)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Step 2 — Partners</h2>
        <p className="text-sm text-muted-foreground">
          Add partners, a second-in-command, or prospective partners. You can skip this and add them later.
        </p>
      </div>

      {partners.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">No partners added yet.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {partners.map((partner) => (
            <li
              key={partner.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{partner.name}</span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {partnerRoleLabel(partner.role_type)}
                  </span>
                </div>
                {partner.email && (
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" /> {partner.email}
                  </p>
                )}
                {partner.notes && <p className="mt-1 text-sm text-muted-foreground">{partner.notes}</p>}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditing(partner)
                    setDialogOpen(true)
                  }}
                  aria-label="Edit partner"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDeleteTarget(partner)}
                  aria-label="Delete partner"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setEditing(null)
          setDialogOpen(true)
        }}
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" /> Add partner
      </Button>

      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack} className="gap-1.5" disabled={isCompleting}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          type="button"
          onClick={onContinue}
          className="h-11 gap-2 pm-gradient pm-button-shadow font-semibold"
          disabled={isCompleting}
        >
          {isCompleting ? "Saving..." : "Continue"}
          {!isCompleting && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>

      <PartnerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        partner={editing}
        isSaving={isSaving}
        errors={errors}
        onSubmit={submit}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove partner?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget ? `"${deleteTarget.name}" will be removed.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                confirmDelete()
              }}
              disabled={isSaving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
