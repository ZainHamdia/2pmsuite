/**
 * 2PM Suite — API configuration.
 *
 * Architecture (see CLEAN_MVVM_ARCHITECTURE.md): the browser only calls
 * same-origin Next.js routes (`LOCAL.*`). Those route handlers call the Laravel
 * backend (`API_CONFIG.BASE_URL` + `BACKEND.*`) via serverFetch.
 *
 *   Backend base : https://api.2pmsuite.com   (NEXT_PUBLIC_API_BASE_URL, read server-side)
 *   Backend prefix: /api/v1                    (admin prefix is OUT OF SCOPE)
 *   Envelope     : { success, message, data | errors }
 */

export const API_CONFIG = {
  /** Laravel base URL — used by Next.js route handlers (server-side). */
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "",
  TIMEOUT: 15000,
} as const

const API_PREFIX = "/api/v1"
const v1 = (path: string): string => `${API_PREFIX}${path.startsWith("/") ? path : `/${path}`}`

/** Laravel endpoints called by the Next.js route handlers (server → backend). */
export const BACKEND = {
  AUTH: {
    LOGIN: v1("/login"),
    REGISTER: v1("/register"),
    FORGOT_PASSWORD: v1("/forgot-password"),
    RESET_PASSWORD: v1("/reset-password"),
    ME: v1("/me"),
    LOGOUT: v1("/logout"),
  },
  LEADER: {
    PROFILE: v1("/leader/profile"),
    PARTNERS: v1("/leader/partners"),
    PARTNER: (id: number | string) => v1(`/leader/partners/${id}`),
  },
  ONBOARDING: {
    SHOW: v1("/onboarding"),
    COMPLETE_STEP: v1("/onboarding/complete-step"),
  },
  LEADERSHIP: {
    STYLES: v1("/leadership/styles"),
    ASSESSMENT: v1("/leadership/assessment"),
    RESULT: v1("/leadership/assessment/result"),
    ATTEMPTS: v1("/leadership/assessment/attempts"),
    ATTEMPT: (id: number | string) => v1(`/leadership/assessment/attempts/${id}`),
    ATTEMPT_COMPLETE: (id: number | string) => v1(`/leadership/assessment/attempts/${id}/complete`),
    FOCUS_AREAS: v1("/leadership/focus-areas"),
    GOALS: v1("/leadership/goals"),
    GOAL: (id: number | string) => v1(`/leadership/goals/${id}`),
    GOAL_UPDATES: (id: number | string) => v1(`/leadership/goals/${id}/updates`),
    TRAINING: v1("/leadership/training"),
    TRAINING_GENERATE: v1("/leadership/training/generate-plan"),
  },
  TRAINING: {
    MODULES: v1("/training/modules"),
    ASSIGNMENT: (id: number | string) => v1(`/training/assignments/${id}`),
    ASSIGNMENT_REFLECTIONS: (id: number | string) => v1(`/training/assignments/${id}/reflections`),
  },
  BUSINESS: {
    PROFILE: v1("/business/profile"),
    MODELS: v1("/business/models"),
    VISION_BRAND: v1("/business/vision-brand"),
    VISION_BRAND_GENERATE: v1("/business/vision-brand/generate"),
    PLANS: v1("/business/plans"),
    PLANS_CURRENT: v1("/business/plans/current"),
    PLANS_GENERATE: v1("/business/plans/generate"),
    PLAN: (id: number | string) => v1(`/business/plans/${id}`),
    PLAN_CHECKINS: (id: number | string) => v1(`/business/plans/${id}/check-ins`),
    PLAN_REGENERATE: (id: number | string) => v1(`/business/plans/${id}/regenerate`),
    FIVE_YEAR: v1("/business/five-year-strategy"),
    FIVE_YEAR_GENERATE: v1("/business/five-year-strategy/generate"),
    FIVE_YEAR_REGENERATE: v1("/business/five-year-strategy/regenerate"),
  },
  TEAM: {
    TEAM: v1("/team"),
    MEMBERS: v1("/team/members"),
    MEMBER: (id: number | string) => v1(`/team/members/${id}`),
    MEMBER_INVITE: (id: number | string) => v1(`/team/members/${id}/invite`),
    MEMBER_GOALS: (id: number | string) => v1(`/team/members/${id}/goals`),
    MEMBER_GOAL: (id: number | string, goal: number | string) => v1(`/team/members/${id}/goals/${goal}`),
    GOALS: v1("/team/goals"),
    GOAL: (id: number | string) => v1(`/team/goals/${id}`),
    ATTRIBUTES: v1("/team/attributes"),
    ATTRIBUTE: (id: number | string) => v1(`/team/attributes/${id}`),
    CULTURE: v1("/team/culture"),
    ORG_CHART: v1("/team/org-chart"),
    SUMMARY: v1("/team/summary"),
    SUMMARY_GENERATE: v1("/team/summary/generate"),
  },
  COACHING: {
    INQUIRIES: v1("/coach-inquiries"),
    PUBLIC_INQUIRIES: v1("/public/coach-inquiries"),
  },
} as const

/** Same-origin Next.js routes called by the browser (client → BFF). */
export const LOCAL = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    FORGOT_PASSWORD: "/api/auth/forgot-password",
    RESET_PASSWORD: "/api/auth/reset-password",
    ME: "/api/auth/me",
    LOGOUT: "/api/auth/logout",
  },
  LEADER: {
    PROFILE: "/api/leader/profile",
    PARTNERS: "/api/leader/partners",
    PARTNER: (id: number | string) => `/api/leader/partners/${id}`,
  },
  ONBOARDING: {
    SHOW: "/api/onboarding",
    COMPLETE_STEP: "/api/onboarding/complete-step",
  },
  LEADERSHIP: {
    STYLES: "/api/leadership/styles",
    ASSESSMENT: "/api/leadership/assessment",
    RESULT: "/api/leadership/assessment/result",
    ATTEMPTS: "/api/leadership/assessment/attempts",
    ATTEMPT: (id: number | string) => `/api/leadership/assessment/attempts/${id}`,
    ATTEMPT_COMPLETE: (id: number | string) => `/api/leadership/assessment/attempts/${id}/complete`,
    FOCUS_AREAS: "/api/leadership/focus-areas",
    GOALS: "/api/leadership/goals",
    GOAL: (id: number | string) => `/api/leadership/goals/${id}`,
    GOAL_UPDATES: (id: number | string) => `/api/leadership/goals/${id}/updates`,
    TRAINING: "/api/leadership/training",
    TRAINING_GENERATE: "/api/leadership/training/generate-plan",
  },
  TRAINING: {
    MODULES: "/api/training/modules",
    ASSIGNMENT: (id: number | string) => `/api/training/assignments/${id}`,
    ASSIGNMENT_REFLECTIONS: (id: number | string) => `/api/training/assignments/${id}/reflections`,
  },
  BUSINESS: {
    PROFILE: "/api/business/profile",
    MODELS: "/api/business/models",
    VISION_BRAND: "/api/business/vision-brand",
    VISION_BRAND_GENERATE: "/api/business/vision-brand/generate",
    PLANS: "/api/business/plans",
    PLANS_CURRENT: "/api/business/plans/current",
    PLANS_GENERATE: "/api/business/plans/generate",
    PLAN: (id: number | string) => `/api/business/plans/${id}`,
    PLAN_CHECKINS: (id: number | string) => `/api/business/plans/${id}/check-ins`,
    PLAN_REGENERATE: (id: number | string) => `/api/business/plans/${id}/regenerate`,
    FIVE_YEAR: "/api/business/five-year-strategy",
    FIVE_YEAR_GENERATE: "/api/business/five-year-strategy/generate",
    FIVE_YEAR_REGENERATE: "/api/business/five-year-strategy/regenerate",
  },
  TEAM: {
    TEAM: "/api/team",
    MEMBERS: "/api/team/members",
    MEMBER: (id: number | string) => `/api/team/members/${id}`,
    MEMBER_INVITE: (id: number | string) => `/api/team/members/${id}/invite`,
    MEMBER_GOALS: (id: number | string) => `/api/team/members/${id}/goals`,
    MEMBER_GOAL: (id: number | string, goal: number | string) => `/api/team/members/${id}/goals/${goal}`,
    GOALS: "/api/team/goals",
    GOAL: (id: number | string) => `/api/team/goals/${id}`,
    ATTRIBUTES: "/api/team/attributes",
    ATTRIBUTE: (id: number | string) => `/api/team/attributes/${id}`,
    CULTURE: "/api/team/culture",
    ORG_CHART: "/api/team/org-chart",
    SUMMARY: "/api/team/summary",
    SUMMARY_GENERATE: "/api/team/summary/generate",
  },
  COACHING: {
    INQUIRIES: "/api/coach-inquiries",
    PUBLIC_INQUIRIES: "/api/public/coach-inquiries",
  },
} as const
