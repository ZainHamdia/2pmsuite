"use client"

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
import type { TeamMember } from "@/src/core/types/team/team"

interface RemoveMemberDialogProps {
  member: TeamMember | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isArchiving?: boolean
}

/** Archive (not hard-delete) confirmation. */
export function RemoveMemberDialog({ member, onOpenChange, onConfirm, isArchiving = false }: RemoveMemberDialogProps) {
  return (
    <AlertDialog open={!!member} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive team member?</AlertDialogTitle>
          <AlertDialogDescription>
            {member ? `"${member.name}" will be archived and hidden from your active team. This does not permanently delete them.` : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isArchiving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => { e.preventDefault(); onConfirm() }}
            disabled={isArchiving}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isArchiving ? "Archiving..." : "Archive"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
