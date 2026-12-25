import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FB] px-4 text-center dark:bg-background">
      <Image src="/logo.png" alt="2PM Logo" width={56} height={56} className="object-contain" />
      <p className="mt-6 text-5xl font-bold text-primary">404</p>
      <h1 className="mt-2 text-xl font-bold text-foreground">Page not found</h1>
      <Button asChild className="mt-6 pm-gradient pm-button-shadow font-semibold">
        <Link href="/login">Back to login</Link>
      </Button>
    </div>
  )
}
