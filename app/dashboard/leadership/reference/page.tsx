"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, Shield, Lightbulb, AlertTriangle, Clock, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  LEADERSHIP_STYLE_DEFINITIONS,
  LEADERSHIP_TRAITS,
} from "@/app/onboarding/constants"

export default function LeadershipReferencePage() {
  const router = useRouter()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/leadership")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leadership Reference</h1>
          <p className="text-muted-foreground mt-1">
            Explore all 7 leadership styles and the core traits that support them
          </p>
        </div>
      </div>

      <Tabs defaultValue="styles" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="styles">Leadership Styles</TabsTrigger>
          <TabsTrigger value="traits">Core Traits</TabsTrigger>
        </TabsList>

        {/* Styles Tab */}
        <TabsContent value="styles" className="space-y-4 mt-6">
          {LEADERSHIP_STYLE_DEFINITIONS.map((style) => (
            <Card key={style.value} className="pm-card-hover">
              <CardHeader>
                <CardTitle className="text-xl">{style.label}</CardTitle>
                <p className="text-muted-foreground">{style.definition}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Strengths</p>
                      <p className="text-sm mt-1">{style.strengths}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Risks</p>
                      <p className="text-sm mt-1">{style.risks}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-info shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Best Used When</p>
                      <p className="text-sm mt-1">{style.bestUsedWhen}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2 border-t">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Core Traits</p>
                    <div className="flex flex-wrap gap-1.5">
                      {style.coreTraits.map((trait) => {
                        const traitDef = LEADERSHIP_TRAITS.find((t) => t.value === trait)
                        return (
                          <Badge key={trait} variant="secondary" className="bg-success/10 text-success border-0">
                            {traitDef?.label || trait}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Blind Spots</p>
                    <div className="flex flex-wrap gap-1.5">
                      {style.blindSpots.map((trait) => {
                        const traitDef = LEADERSHIP_TRAITS.find((t) => t.value === trait)
                        return (
                          <Badge key={trait} variant="secondary" className="bg-warning/10 text-warning border-0">
                            {traitDef?.label || trait}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Traits Tab */}
        <TabsContent value="traits" className="space-y-4 mt-6">
          {LEADERSHIP_TRAITS.map((trait) => (
            <Card key={trait.value} className="pm-card-hover">
              <CardHeader>
                <CardTitle className="text-xl">{trait.label}</CardTitle>
                <p className="text-muted-foreground">{trait.definition}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium text-muted-foreground mb-3">Development Actions</p>
                <div className="space-y-2">
                  {trait.actions.map((action, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
