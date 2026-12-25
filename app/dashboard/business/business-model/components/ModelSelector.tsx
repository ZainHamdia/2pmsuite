"use client"

import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { BusinessModel } from "@/src/core/types/business/business"

interface ModelSelectorProps {
  models: BusinessModel[]
  selectedId: number | null
  onChange: (id: number) => void
  onSave: () => void
  isSaving?: boolean
  dirty?: boolean
}

/** Business model dropdown (saved as business_model_id on the profile). */
export function ModelSelector({ models, selectedId, onChange, onSave, isSaving = false, dirty = false }: ModelSelectorProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div className="flex-1 space-y-2">
          <Label>Business model</Label>
          <Select
            value={selectedId != null ? String(selectedId) : ""}
            onValueChange={(v) => onChange(Number(v))}
          >
            <SelectTrigger className="h-12"><SelectValue placeholder="Select a business model" /></SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m.id} value={String(m.id)}>{m.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={onSave} disabled={isSaving || !dirty || selectedId == null} className="h-12 gap-2 pm-gradient pm-button-shadow font-semibold">
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  )
}
