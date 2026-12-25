"use client"

import { useState } from "react"
import { Plus, X, Loader2, ThumbsUp, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AttributeType, CreateAttributeRequest, TeamAttribute } from "@/src/core/types/team/attributes"

interface CollectiveAttributesCardProps {
  attributes: TeamAttribute[]
  onAdd: (data: CreateAttributeRequest) => void
  onDelete: (id: number) => void
  addingType?: AttributeType | null
  deletingId?: number | null
}

function Column({
  type, title, icon, items, onAdd, onDelete, adding, deletingId,
}: {
  type: AttributeType
  title: string
  icon: React.ReactNode
  items: TeamAttribute[]
  onAdd: (data: CreateAttributeRequest) => void
  onDelete: (id: number) => void
  adding: boolean
  deletingId?: number | null
}) {
  const [label, setLabel] = useState("")
  const submit = () => {
    if (!label.trim()) return
    onAdd({ type, label: label.trim() })
    setLabel("")
  }
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="space-y-1.5">
        {items.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="text-sm text-foreground">{a.label}</span>
            <button onClick={() => onDelete(a.id)} aria-label="Remove" className="text-muted-foreground hover:text-destructive">
              {deletingId === a.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={type === "strength" ? "Add a strength" : "Add a gap"}
          className="h-9"
        />
        <Button onClick={submit} disabled={adding || !label.trim()} size="sm" variant="outline" className="h-9 shrink-0">
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

/** Collective team strengths & gaps (team attributes). */
export function CollectiveAttributesCard({ attributes, onAdd, onDelete, addingType, deletingId }: CollectiveAttributesCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold text-foreground">Collective Strengths & Gaps</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <Column type="strength" title="Strengths" icon={<ThumbsUp className="h-4 w-4 text-success" />}
          items={attributes.filter((a) => a.type === "strength")} onAdd={onAdd} onDelete={onDelete} adding={addingType === "strength"} deletingId={deletingId} />
        <Column type="gap" title="Gaps" icon={<Target className="h-4 w-4 text-warning" />}
          items={attributes.filter((a) => a.type === "gap")} onAdd={onAdd} onDelete={onDelete} adding={addingType === "gap"} deletingId={deletingId} />
      </div>
    </div>
  )
}
