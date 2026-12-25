"use client"

import Link from "next/link"
import { MoreVertical, Pencil, Mail, Archive, Loader2 } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { MEMBER_STATUS_LABELS, type TeamMember } from "@/src/core/types/team/team"

interface TeamMemberRowProps {
  member: TeamMember
  onView: (member: TeamMember) => void
  onInvite: (member: TeamMember) => void
  onRemove: (member: TeamMember) => void
  invitingId?: number | null
}

const STATUS_CLASS: Record<string, string> = {
  active: "bg-success/10 text-success",
  invited: "bg-info/10 text-info",
  archived: "bg-muted text-muted-foreground",
}

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()

export function TeamMemberRow({ member, onView, onInvite, onRemove, invitingId }: TeamMemberRowProps) {
  const inviting = invitingId === member.id
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/30">
      <button onClick={() => onView(member)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <Avatar className="h-10 w-10 border border-border">
          <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(member.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{member.name}</p>
          <p className="truncate text-sm text-muted-foreground">{member.title || "—"}</p>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-2">
        {member.category?.label && (
          <span className="hidden rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary sm:inline">
            {member.category.label}
          </span>
        )}
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLASS[member.status])}>
          {MEMBER_STATUS_LABELS[member.status]}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" aria-label="Member actions">
              {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/team/edit/${member.id}`}><Pencil className="mr-2 h-4 w-4" /> Edit</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onInvite(member)}>
              <Mail className="mr-2 h-4 w-4" /> {member.status === "invited" ? "Resend invite" : "Invite"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onRemove(member)} className="text-destructive focus:text-destructive">
              <Archive className="mr-2 h-4 w-4" /> Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
