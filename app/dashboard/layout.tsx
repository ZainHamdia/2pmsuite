"use client"

import { useState, useEffect } from "react"
import { usePathname, notFound } from "next/navigation"
import { DASHBOARD_LOCKED } from "@/src/lib/preview-lock"
import { useTheme } from "next-themes"
import {
  LayoutDashboard,
  Target,
  Briefcase,
  Users,
  MessageCircle,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Link from "next/link"
import Image from "next/image"
import { AuthProvider, useAuth } from "@/src/contexts/auth-context"

function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { logout } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [activeNav, setActiveNav] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { id: "leadership", label: "Leadership", icon: Target, href: "/dashboard/leadership" },
    { id: "business", label: "Business", icon: Briefcase, href: "/dashboard/business" },
    { id: "team", label: "Team", icon: Users, href: "/dashboard/team" },
    { id: "coaching", label: "Coaching", icon: MessageCircle, href: "/dashboard/coaching" },
  ]

  // Update active nav based on current pathname
  useEffect(() => {
    // Check exact match first, then prefix match for nested routes (e.g. /dashboard/team/edit/123)
    const currentNavItem = navItems.find(item => pathname === item.href)
      || navItems.find(item => item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))
    if (currentNavItem) {
      setActiveNav(currentNavItem.id)
    } else if (pathname === "/dashboard" || pathname === "/dashboard/") {
      setActiveNav("dashboard")
    }
  }, [pathname])

  // Get current page title
  const getCurrentPageTitle = () => {
    const currentNavItem = navItems.find(item => pathname === item.href)
      || navItems.find(item => item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))
    if (currentNavItem) {
      return currentNavItem.label
    }
    return "Dashboard"
  }

  const handleNavClick = (item: typeof navItems[0]) => {
    setActiveNav(item.id)
    setSidebarOpen(false)
  }

  const handleLogout = () => {
    setLogoutDialogOpen(true)
  }

  const confirmLogout = () => {
    // Revokes the backend token, clears the cookie, and redirects to /login.
    logout()
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64
        bg-card border-r border-border
        shadow-lg transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Image
                src="/logo.png"
                alt="2PM Logo"
                width={32}
                height={32}
                className="object-contain"
              />
              <h1 className="text-xl font-bold text-primary pm-text-glow flex flex-col leading-none">
                <span>2PM</span>
                <span className="text-[10px] font-normal text-muted-foreground tracking-wider">Practice Excellence</span>
              </h1>
            </Link>
            <div className="flex items-center gap-2">
              {/* Theme Toggle */}
              {mounted && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleTheme}
                  className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                >
                  {theme === "dark" ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </Button>
              )}
              {/* Mobile Close Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden text-muted-foreground hover:text-primary hover:bg-primary/10"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        <nav className="mt-8">
          <ul className="space-y-1 px-4">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.id

              return (
                <li key={item.id}>
                  <Link href={item.href}>
                    <div
                      onClick={() => handleNavClick(item)}
                      className={`
                        flex items-center px-4 py-3 mx-1 rounded-xl font-medium transition-all duration-200 cursor-pointer
                        ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                        }
                      `}
                    >
                      <Icon
                        className={`w-5 h-5 mr-3 ${isActive ? "drop-shadow-[0_0_8px_rgba(24,195,184,0.6)]" : ""}`}
                      />
                      {item.label}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>

          {/* Logout Button */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 mx-1 rounded-xl font-medium transition-all duration-200 text-muted-foreground hover:bg-primary/5 hover:text-primary"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Mobile Header */}
        <div className="lg:hidden border-b border-border bg-card px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-primary hover:bg-primary/10"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Image
                src="/logo.png"
                alt="2PM Logo"
                width={28}
                height={28}
                className="object-contain"
              />
              <span className="text-lg font-semibold text-primary">2PM</span>
            </Link>
            {/* Mobile Theme Toggle */}
            {mounted && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="text-muted-foreground hover:text-primary hover:bg-primary/10"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="p-6">
          {children}
        </div>
      </main>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/20 rounded-full flex items-center justify-center">
              <LogOut className="w-8 h-8 text-primary" />
            </div>
            <AlertDialogTitle className="text-xl font-bold text-foreground text-center">Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-center">
              Are you sure you want to logout? You will need to sign in again to access your dashboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex space-x-3">
            <AlertDialogCancel className="flex-1">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmLogout}
              className="flex-1 bg-primary hover:bg-pm-blue-hover text-primary-foreground"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // TEMPORARY client-preview lock: the post-onboarding app still has mock data, so the
  // whole /dashboard/* area returns 404. Auth + onboarding stay open. Flip DASHBOARD_LOCKED
  // off (src/lib/preview-lock.ts) to restore. See EXECUTION_PLAN.md.
  if (DASHBOARD_LOCKED) notFound()
  return (
    <AuthProvider>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  )
}
