"use client"

import { useState, useEffect } from "react"
import { useTheme } from "next-themes"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Target, Briefcase, Users, Sparkles, TrendingUp, BarChart3, Goal, Brain, Sun, Moon, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { PublicInquiryForm } from "../components/PublicInquiryForm"
import { usePublicInquiryViewModel } from "@/src/core/viewmodels/public-inquiry.viewmodel"

export default function PlatformLandingPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const inquiryVm = usePublicInquiryViewModel()

  useEffect(() => {
    setMounted(true)
  }, [])

  const features = [
    {
      icon: Target,
      title: "Leadership Development",
      description: "Assess your leadership style and get personalized recommendations for growth.",
    },
    {
      icon: Briefcase,
      title: "Business Strategy",
      description: "Create business plans, set strategic goals, and track your company's progress.",
    },
    {
      icon: Users,
      title: "Team Management",
      description: "Build high-performing teams with goal tracking and performance insights.",
    },
  ]

  const benefits = [
    { text: "Personalized insights tailored to you", icon: Brain },
    { text: "Track progress with visual dashboards", icon: BarChart3 },
    { text: "Set and achieve meaningful goals", icon: Goal },
    { text: "Develop your leadership style", icon: Target },
    { text: "Build stronger teams", icon: Users },
    { text: "Strategic business planning", icon: TrendingUp },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/logo.png"
                  alt="2PM Logo"
                  width={40}
                  height={40}
                  className="object-contain"
                />
                <span className="text-2xl font-bold text-primary">2PM</span>
              </Link>
              {mounted && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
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
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost">Home</Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button className="pm-gradient pm-button-shadow">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Expert-Driven Leadership Coaching</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-4 leading-tight">
            Become a Better Leader,<br />
            <span className="text-primary">Build a Stronger Business</span>
          </h1>
          <p className="text-lg sm:text-xl text-primary/80 font-medium mb-6">
            Expert coaching to transform your leadership, team, and business.
          </p>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            2PM is the platform that helps business leaders develop their leadership skills,
            create winning strategies, and build high-performing teams.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="pm-gradient pm-button-shadow text-lg h-14 px-8 gap-2">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg h-14 px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Everything You Need to Lead
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Three powerful modules designed to help you grow as a leader and scale your business.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="pm-card-hover border-0 shadow-lg">
                  <CardContent className="p-8">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Why Leaders Choose 2PM
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform provides personalized insights and recommendations
              to help you reach your full potential as a leader.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <div key={index} className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-foreground font-medium">{benefit.text}</span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Transform Your Leadership?
          </h2>
          <p className="text-lg text-muted-foreground mb-2">
            Join thousands of leaders who are transforming their businesses with 2PM.
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            Used by 500+ executives in finance, consulting, and professional services.
          </p>
          <Link href="/signup">
            <Button size="lg" className="pm-gradient pm-button-shadow text-lg h-14 px-8 gap-2">
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Connect with the Coach */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Connect with the Coach
            </h2>
            <p className="text-lg text-muted-foreground">
              Have questions? Send us a message and we&apos;ll get back to you.
            </p>
          </div>
          <PublicInquiryForm
            onSubmit={async (req) => {
              const ok = await inquiryVm.submit(req)
              if (ok) toast.success("Message sent! We'll get back to you soon.")
              return ok
            }}
            isSubmitting={inquiryVm.state.isSubmitting}
            error={inquiryVm.state.error}
            errors={inquiryVm.state.validationErrors}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © 2025 2PM Suite. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
              Home
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Terms
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
