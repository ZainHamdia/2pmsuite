"use client"

interface DashboardGreetingProps {
  name?: string | null
}

/** "Welcome back" greeting using the leader's first name. */
export function DashboardGreeting({ name }: DashboardGreetingProps) {
  const first = name?.trim().split(" ")[0] || "there"
  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground">Welcome back, {first}</h1>
      <p className="mt-1 text-muted-foreground">Here&apos;s where to focus next.</p>
    </div>
  )
}
