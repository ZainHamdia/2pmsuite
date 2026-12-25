"use client"

import { useState } from "react"
import { RefreshCw, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface RegeneratePanelProps {
  onRegenerate: (summary: string) => void
  isRegenerating?: boolean
  error?: string | null
}

/** Regenerate the plan into a new active version after a check-in. */
export function RegeneratePanel({ onRegenerate, isRegenerating = false, error }: RegeneratePanelProps) {
  const [summary, setSummary] = useState("")
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/50 p-6">
      <div className="flex items-center gap-2">
        <RefreshCw className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-foreground">Regenerate after check-in</h3>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Creates a new active version. Delayed objectives move to the next quarter; removed ones are dropped. History is kept.
      </p>
      <div className="mt-4 space-y-2">
        <Label htmlFor="rg-summary">Summary (optional)</Label>
        <Input id="rg-summary" className="h-11" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="e.g. Regenerated after Q1 check-in" />
      </div>
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}
      <Button onClick={() => onRegenerate(summary)} disabled={isRegenerating} className="mt-4 h-11 gap-2" variant="outline">
        {isRegenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        {isRegenerating ? "Regenerating..." : "Regenerate plan"}
      </Button>
    </div>
  )
}
