/**
 * Business module static reference content.
 *
 * Per the Phase-5 decision: the API is the source of truth for the *selected model*
 * (id, key, name, description). The richer per-model UI (Focus/Primary goals +
 * Recommended Meetings/Committees) is STATIC content keyed by the API model `key`.
 * Never sent to or saved on the backend. Falls back to the API `description` when a
 * key has no local mapping.
 */

export interface BusinessModelContent {
  focusGoals: string
  primaryGoals: string
  recommendedMeetings: string[]
  recommendedCommittees: string[]
}

const BASE_MEETINGS = [
  "Weekly leadership check-in (30 min)",
  "Monthly KPI review (60 min)",
  "Quarterly strategy session (2 hrs)",
]

const BASE_COMMITTEES = ["Operations / Process committee", "Customer / Client experience committee"]

/** Per-model content keyed by the backend model `key` (snake_case). */
const MODEL_CONTENT: Record<string, BusinessModelContent> = {
  coaching_consulting: {
    focusGoals: "Trust building, results delivery, thought leadership",
    primaryGoals: "High-margin revenue, client transformation",
    recommendedMeetings: ["Weekly pipeline review (30 min)"],
    recommendedCommittees: ["Quality & delivery committee"],
  },
  service_based: {
    focusGoals: "Client delivery, relationship management, efficiency, pricing strategy",
    primaryGoals: "Generate cash flow, build credibility, create repeat clients",
    recommendedMeetings: ["Weekly pipeline review (30 min)"],
    recommendedCommittees: ["Quality & delivery committee"],
  },
  product_based: {
    focusGoals: "Product quality, branding, inventory or distribution, margins",
    primaryGoals: "Scale sales volume, build brand recognition, optimize profit",
    recommendedMeetings: ["Monthly product & inventory review (45 min)"],
    recommendedCommittees: ["Product committee"],
  },
  subscription_membership: {
    focusGoals: "Retention, ongoing value creation, community or product engagement",
    primaryGoals: "Predictable revenue, long-term customer relationships",
    recommendedMeetings: ["Monthly churn & retention review (45 min)"],
    recommendedCommittees: ["Product / value-delivery committee"],
  },
  freemium_to_paid: {
    focusGoals: "User acquisition, conversion strategy, feature differentiation",
    primaryGoals: "Grow user base, convert to paying customers",
    recommendedMeetings: ["Monthly conversion funnel review (45 min)"],
    recommendedCommittees: ["Growth committee"],
  },
  licensing: {
    focusGoals: "IP protection, partner selection, quality control",
    primaryGoals: "Scale revenue without increasing headcount",
    recommendedMeetings: ["Quarterly partner review (60 min)"],
    recommendedCommittees: ["Partnerships committee"],
  },
  education_training: {
    focusGoals: "Curriculum design, learning outcomes, marketing reach",
    primaryGoals: "Establish authority, scalable knowledge transfer",
    recommendedMeetings: ["Monthly content & outcomes review (45 min)"],
    recommendedCommittees: ["Curriculum committee"],
  },
  community_led: {
    focusGoals: "Engagement, facilitation, member experience",
    primaryGoals: "Retention, network value, recurring income",
    recommendedMeetings: ["Monthly engagement review (45 min)"],
    recommendedCommittees: ["Member experience committee"],
  },
  marketplace: {
    focusGoals: "Platform trust, liquidity, user experience",
    primaryGoals: "Transaction volume growth, network effects",
    recommendedMeetings: ["Monthly supply/demand balance review (45 min)"],
    recommendedCommittees: ["Trust & safety committee"],
  },
}

/** Resolve static UI content for a model `key`; falls back to the API description. */
export function getBusinessModelContent(
  key: string | null | undefined,
  fallbackDescription?: string | null,
): BusinessModelContent {
  const specific = key ? MODEL_CONTENT[key] : undefined
  return {
    focusGoals: specific?.focusGoals ?? fallbackDescription ?? "—",
    primaryGoals: specific?.primaryGoals ?? "—",
    recommendedMeetings: [...BASE_MEETINGS, ...(specific?.recommendedMeetings ?? [])],
    recommendedCommittees: [...BASE_COMMITTEES, ...(specific?.recommendedCommittees ?? [])],
  }
}

/** Curated industry options for the profile dropdown (sent to the API as a string). */
export const INDUSTRIES: string[] = [
  "Leadership coaching",
  "Finance",
  "Consulting",
  "Professional Services",
  "Technology",
  "Healthcare",
  "Real Estate",
  "Retail",
  "Education",
  "Manufacturing",
  "Other",
]

/** Curated revenue-range options (sent to the API as a string). */
export const REVENUE_RANGES: string[] = [
  "Under $100k",
  "$100k-$250k",
  "$250k-$500k",
  "$500k-$1M",
  "$1M-$2M",
  "$2M-$5M",
  "$5M+",
]
