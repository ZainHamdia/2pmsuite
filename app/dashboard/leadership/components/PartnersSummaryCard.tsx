"use client"

import Link from "next/link"
import { Users, ArrowRight, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { partnerRoleLabel, type Partner } from "@/src/core/types/leader/leader"

interface PartnersSummaryCardProps {
  partners: Partner[]
  isLoading?: boolean
}

/** Read-only partner summary on the leadership overview. Editing lives in Core Information. */
export function PartnersSummaryCard({ partners, isLoading = false }: PartnersSummaryCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Partners</CardTitle>
          </div>
          <Link
            href="/dashboard/leadership/core"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            Manage <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : partners.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No partners added yet. Add partners, a second-in-command, or prospective partners in Core Information.
          </p>
        ) : (
          <ul className="space-y-2">
            {partners.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <span className="font-medium text-foreground">{p.name}</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {partnerRoleLabel(p.role_type)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
