export interface InquiryPayload {
  name: string
  email: string
  organization: string
  topic: string
  message: string
  submittedAt: string
  sourceUrl?: string
}

export type ParseInquiryResult =
  | { ok: true; data: InquiryPayload }
  | { ok: false; message: string }

export class EmailNotConfiguredError extends Error {
  constructor() {
    super(
      "Resend email delivery is not configured. Set RESEND_API_KEY in your server environment.",
    )
    this.name = "EmailNotConfiguredError"
  }
}

const DEFAULT_RECIPIENT = "angie@2pmsuite.com"
const DEFAULT_FROM = "2PM Suite <inquiries@2pmsuite.com>"
const DEFAULT_TOPIC = "General 2PM Suite Inquiry"
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim()
}

function parseRecipients(raw: string | undefined): string[] {
  const source = raw?.trim() || DEFAULT_RECIPIENT
  const list = source
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
  return list.length > 0 ? list : [DEFAULT_RECIPIENT]
}

export function parseInquiryInput(body: unknown, sourceUrl?: string): ParseInquiryResult {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Invalid inquiry submission." }
  }

  const record = body as Record<string, unknown>
  const name = readString(record.name)
  const email = readString(record.email)
  const organization = readString(record.organization)
  const topic = readString(record.topic) || DEFAULT_TOPIC
  const message = readString(record.message)

  if (!name || !email || !EMAIL_REGEX.test(email) || !message) {
    return {
      ok: false,
      message: "Please provide your name, a valid email address, and a brief message.",
    }
  }

  if (name.length > 200 || email.length > 254 || organization.length > 255 || topic.length > 255) {
    return {
      ok: false,
      message: "One or more fields exceed the allowed length.",
    }
  }

  if (message.length > 10000) {
    return {
      ok: false,
      message: "Your message is too long. Please keep it under 10,000 characters.",
    }
  }

  return {
    ok: true,
    data: {
      name,
      email,
      organization: organization || "Not specified",
      topic,
      message,
      submittedAt: new Date().toISOString(),
      sourceUrl: sourceUrl?.trim() || undefined,
    },
  }
}

export function buildInquiryEmailContent(payload: InquiryPayload): {
  subject: string
  text: string
  html: string
} {
  const safeTopic = stripHeaderBreaks(payload.topic)
  const safeName = stripHeaderBreaks(payload.name)
  const subject = `2PM Suite Inquiry: ${safeTopic} — ${safeName}`

  const textLines = [
    "New 2PM Suite™ Website Inquiry",
    "==========================================",
    "",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Organization / Practice: ${payload.organization}`,
    `Area of Interest: ${payload.topic}`,
    "",
    "Message:",
    "------------------------------------------",
    payload.message,
    "------------------------------------------",
    "",
    `Submitted (UTC): ${payload.submittedAt}`,
  ]

  if (payload.sourceUrl) {
    textLines.push(`Source: ${payload.sourceUrl}`)
  }

  const formattedMessageHtml = escapeHtml(payload.message).replace(/\r?\n/g, "<br />")
  const sourceRowHtml = payload.sourceUrl
    ? `<tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Source Page</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;color:#3d445c;">${escapeHtml(payload.sourceUrl)}</td>
      </tr>`
    : ""

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f6f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1d2238;">
    <div style="max-width:640px;margin:0 auto;background-color:#ffffff;border:1px solid #e6e2da;border-radius:12px;overflow:hidden;">
      <div style="background-color:#2d3154;padding:22px 28px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#8ee8e0;font-weight:700;">2PM Suite&trade; &middot; New Website Inquiry</div>
        <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-weight:600;color:#ffffff;">${escapeHtml(payload.topic)}</h1>
      </div>

      <div style="padding:24px 28px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #e6e2da;border-radius:8px;overflow:hidden;font-size:14px;line-height:1.5;">
          <tbody>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Name</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;color:#1d2238;">${escapeHtml(payload.name)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Email</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;color:#1d2238;"><a href="mailto:${escapeHtml(payload.email)}" style="color:#0e7a74;text-decoration:none;">${escapeHtml(payload.email)}</a></td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Organization / Practice</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;color:#1d2238;">${escapeHtml(payload.organization)}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Area of Interest</td>
              <td style="padding:10px 14px;border-bottom:1px solid #e6e2da;color:#1d2238;">${escapeHtml(payload.topic)}</td>
            </tr>
            ${sourceRowHtml}
            <tr>
              <td style="padding:10px 14px;font-weight:600;color:#2d3154;width:190px;vertical-align:top;">Submitted (UTC)</td>
              <td style="padding:10px 14px;color:#5a6178;">${escapeHtml(payload.submittedAt)}</td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:22px;">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;font-weight:700;color:#2d3154;margin-bottom:8px;">Message</div>
          <div style="padding:16px 18px;background-color:#faf8f4;border:1px solid #e6e2da;border-radius:8px;font-size:15px;line-height:1.6;color:#1d2238;">
            ${formattedMessageHtml}
          </div>
        </div>

        <p style="margin:20px 0 0;font-size:13px;color:#5a6178;">
          Reply directly to this email to respond to ${escapeHtml(payload.name)} (${escapeHtml(payload.email)}).
        </p>
      </div>
    </div>
  </body>
</html>`

  return { subject, text: textLines.join("\n"), html }
}

export async function sendInquiryEmail(payload: InquiryPayload): Promise<{ id?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    throw new EmailNotConfiguredError()
  }

  const to = parseRecipients(process.env.INQUIRY_TO_EMAIL)
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.MAIL_FROM?.trim() ||
    DEFAULT_FROM
  const content = buildInquiryEmailContent(payload)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: [payload.email],
        subject: content.subject,
        text: content.text,
        html: content.html,
      }),
      signal: controller.signal,
    })

    const data = (await response.json().catch(() => null)) as
      | { id?: string; message?: string; name?: string }
      | null

    if (!response.ok) {
      throw new Error(
        `Resend API error (${response.status}): ${data?.message || response.statusText}`,
      )
    }

    return { id: data?.id }
  } finally {
    clearTimeout(timer)
  }
}
