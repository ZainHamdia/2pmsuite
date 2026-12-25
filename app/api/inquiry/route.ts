import { NextRequest, NextResponse } from "next/server"
import {
  EmailNotConfiguredError,
  parseInquiryInput,
  sendInquiryEmail,
} from "@/src/lib/inquiry-mailer"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 },
    )
  }

  const sourceUrl = request.headers.get("referer") || request.headers.get("origin") || undefined
  const parsed = parseInquiryInput(body, sourceUrl)
  if (!parsed.ok) {
    return NextResponse.json(
      { success: false, message: parsed.message },
      { status: 400 },
    )
  }

  try {
    await sendInquiryEmail(parsed.data)
    return NextResponse.json(
      {
        success: true,
        message: "Your inquiry has been sent.",
      },
      { status: 200 },
    )
  } catch (error) {
    if (error instanceof EmailNotConfiguredError) {
      console.error("[/api/inquiry] Configuration error:", error.message)
      return NextResponse.json(
        {
          success: false,
          message: "Inquiry email delivery is not configured on the server yet.",
        },
        { status: 503 },
      )
    }

    console.error("[/api/inquiry] Email send failed:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Unable to send your inquiry right now. Please try again in a moment.",
      },
      { status: 502 },
    )
  }
}
