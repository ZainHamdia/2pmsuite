import Link from "next/link"
import Image from "next/image"
import { Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Post-invite-registration state. The team-member experience lives in the mobile app, not the web. */
export default function ContinueInAppPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FB] px-4 text-center dark:bg-background">
      <Image src="/logo.png" alt="2PM Logo" width={56} height={56} className="object-contain" />
      <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
        <Smartphone className="h-7 w-7 text-primary" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-foreground">Your account is ready</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Please continue in the mobile app to access your team experience.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/login">Back to login</Link>
      </Button>
    </div>
  )
}
