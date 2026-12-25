"use client"

import { RefreshCw, Loader2, AlertTriangle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RegenerateStrategyCardProps {
  onRegenerate: () => void
  isRegenerating?: boolean
  error?: string | null
}

/** Shown when the strategy is needs_review (the active business plan changed). */
export function RegenerateStrategyCard({ onRegenerate, isRegenerating = false, error }: RegenerateStrategyCardProps) {
  return (
    <div className="rounded-2xl border border-warning/40 bg-warning/10 px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-warning" />
          <div>
            <p className="text-sm font-semibold text-foreground">This strategy needs review</p>
            <p className="text-sm text-muted-foreground">Your business plan changed. Regenerate to re-anchor the roadmap.</p>
          </div>
        </div>
        <Button onClick={onRegenerate} disabled={isRegenerating} variant="outline" className="gap-2">
          {isRegenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {isRegenerating ? "Regenerating..." : "Regenerate"}
        </Button>
      </div>
      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-2.5">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}
    </div>
  )
}
