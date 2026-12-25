import Link from "next/link"
import { User, Goal, BookOpen, Library, ArrowRight, type LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const NAV: { href: string; title: string; description: string; icon: LucideIcon }[] = [
  { href: "/dashboard/leadership/core", title: "Core Information", description: "Personal and business details", icon: User },
  { href: "/dashboard/leadership/goals", title: "Leadership Goals", description: "Track your development goals", icon: Goal },
  { href: "/dashboard/leadership/training", title: "Training", description: "Personalized training modules", icon: BookOpen },
  { href: "/dashboard/leadership/reference", title: "Reference", description: "7 styles & 7 core traits", icon: Library },
]

/** Leadership module navigation cards. */
export function LeadershipNavCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {NAV.map(({ href, title, description, icon: Icon }) => (
        <Link key={href} href={href}>
          <Card className="pm-card-hover h-full cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-primary/10 p-3">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
