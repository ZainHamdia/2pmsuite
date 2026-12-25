/**
 * TEMPORARY client-preview lock.
 *
 * While the post-onboarding app still shows mock data, the entire `/dashboard/*` area
 * returns 404 (see app/dashboard/layout.tsx). This lets a client preview only reach the
 * wired flows: Landing, Login, Sign up, Reset password, and the Onboarding wizard.
 * `/api/*` is unaffected, so onboarding's backend calls keep working.
 *
 * To restore full access (e.g. once Business/Team/Dashboard are real), set this to `false`.
 */
export const DASHBOARD_LOCKED = false
