import type { Metadata } from "next"
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google"
import { EditorialHome } from "./components/EditorialHome"

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
})

export const metadata: Metadata = {
  title: "2PM Suite™ — Leadership & Organizational Performance | Practice Excellence",
  description:
    "2PM Suite™ partners with leaders and organizations to strengthen leadership, optimize team performance, and align strategy with execution to drive lasting business results.",
  icons: {
    icon: "/assets/2pm-logo.png",
    apple: "/assets/2pm-logo.png",
  },
  openGraph: {
    type: "website",
    url: "https://2pmsuite.com/",
    title: "2PM Suite™ — Leadership & Organizational Performance | Practice Excellence",
    description:
      "Partnering with leaders and organizations to strengthen leadership, optimize team performance, and align strategy with execution to drive lasting business results.",
    images: [
      {
        url: "https://2pmsuite.com/assets/og-preview.png",
        width: 1024,
        height: 343,
        alt: "2PM Suite — Practice Excellence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "2PM Suite™ — Leadership & Organizational Performance | Practice Excellence",
    description:
      "Partnering with leaders and organizations to strengthen leadership, optimize team performance, and align strategy with execution to drive lasting business results.",
    images: [
      {
        url: "https://2pmsuite.com/assets/og-preview.png",
        alt: "2PM Suite — Practice Excellence",
      },
    ],
  },
}

export default function HomePage() {
  return <EditorialHome fontClassName={`${newsreader.variable} ${plusJakartaSans.variable}`} />
}
