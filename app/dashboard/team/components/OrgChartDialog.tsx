"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TeamOrgChart } from "./org-chart"
import type { TeamMember } from "@/src/core/types/team/team"
import type { OrgChartNode } from "@/src/core/types/team/org-chart"

interface OrgChartDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  members: TeamMember[]
  nodes: OrgChartNode[]
  leaderName?: string
}

/** Read-only organization chart dialog. */
export function OrgChartDialog({ open, onOpenChange, members, nodes, leaderName }: OrgChartDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[820px]">
        <DialogHeader>
          <DialogTitle>Organization Chart</DialogTitle>
          <DialogDescription>A visual hierarchy of your team.</DialogDescription>
        </DialogHeader>
        <TeamOrgChart members={members} nodes={nodes} leaderName={leaderName} />
      </DialogContent>
    </Dialog>
  )
}
