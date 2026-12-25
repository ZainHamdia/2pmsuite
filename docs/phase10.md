# Phase 10 API Documentation - Main Web UAT Polish

## Scope

Phase 10 stabilizes the main web app before starting the admin portal or mobile app.

This phase does not add new backend endpoints. It verifies and polishes all main-web API integrations already built in Phases 1-6, 8, and 9.

Use this API base URL:

```text
https://api.2pmsuite.com
```

## Current Web Scope

In scope:

- Leader auth
- Password reset
- Leader onboarding
- Leader profile and partners
- Leadership assessment
- Leadership goals
- Leadership training
- Business planning
- Team management from leader side
- Team member invite trigger from leader side
- Coaching inquiries
- Real leader dashboard
- Public inquiry form if present
- Minimal invite acceptance bridge only if already needed by email links

Out of scope:

- Admin panel screens
- Team-member web portal screens
- Mobile app screens
- Team-member dashboard/goals/training/career-path/profile web pages

## Phase 10 Endpoint Coverage

### Auth And Account

```text
POST /api/v1/register
POST /api/v1/login
GET  /api/v1/me
POST /api/v1/logout
POST /api/v1/forgot-password
POST /api/v1/reset-password
```

### Onboarding And Leader Profile

```text
GET   /api/v1/onboarding
PATCH /api/v1/onboarding
POST  /api/v1/onboarding/complete-step
GET   /api/v1/leader/profile
PATCH /api/v1/leader/profile
GET   /api/v1/leader/partners
POST  /api/v1/leader/partners
PATCH /api/v1/leader/partners/{partner}
DELETE /api/v1/leader/partners/{partner}
```

### Leadership

```text
GET   /api/v1/leadership/styles
GET   /api/v1/leadership/assessment
POST  /api/v1/leadership/assessment/attempts
GET   /api/v1/leadership/assessment/attempts/{attempt}
PATCH /api/v1/leadership/assessment/attempts/{attempt}
POST  /api/v1/leadership/assessment/attempts/{attempt}/complete
GET   /api/v1/leadership/assessment/result
GET   /api/v1/leadership/focus-areas
GET   /api/v1/leadership/goals
POST  /api/v1/leadership/goals
PATCH /api/v1/leadership/goals/{goal}
POST  /api/v1/leadership/goals/{goal}/updates
GET   /api/v1/leadership/training
POST  /api/v1/leadership/training/generate-plan
GET   /api/v1/training/modules
PATCH /api/v1/training/assignments/{assignment}
POST  /api/v1/training/assignments/{assignment}/reflections
```

### Business

```text
GET   /api/v1/business/profile
PATCH /api/v1/business/profile
GET   /api/v1/business/models
GET   /api/v1/business/vision-brand
POST  /api/v1/business/vision-brand/generate
GET   /api/v1/business/plans/current
POST  /api/v1/business/plans
POST  /api/v1/business/plans/generate
GET   /api/v1/business/plans/{plan}
POST  /api/v1/business/plans/{plan}/check-ins
POST  /api/v1/business/plans/{plan}/regenerate
GET   /api/v1/business/five-year-strategy
POST  /api/v1/business/five-year-strategy/generate
POST  /api/v1/business/five-year-strategy/regenerate
```

### Team Management - Leader Side Only

```text
GET    /api/v1/team
POST   /api/v1/team/members
GET    /api/v1/team/members/{member}
PATCH  /api/v1/team/members/{member}
DELETE /api/v1/team/members/{member}
POST   /api/v1/team/members/{member}/invite
POST   /api/v1/team/members/{member}/goals
PATCH  /api/v1/team/members/{member}/goals/{goal}
GET    /api/v1/team/goals
POST   /api/v1/team/goals
PATCH  /api/v1/team/goals/{goal}
GET    /api/v1/team/attributes
POST   /api/v1/team/attributes
DELETE /api/v1/team/attributes/{attribute}
GET    /api/v1/team/culture
PATCH  /api/v1/team/culture
GET    /api/v1/team/summary
POST   /api/v1/team/summary/generate
```

Org chart can remain read-only for this web phase:

```text
GET /api/v1/team/org-chart
```

Do not wire the org chart editor unless it was intentionally added:

```text
PATCH /api/v1/team/org-chart
```

### Coaching Inquiries

```text
GET  /api/v1/coach-inquiries
POST /api/v1/coach-inquiries
POST /api/v1/public/coach-inquiries
```

### Dashboard

The Phase 9 dashboard composes:

```text
GET /api/v1/me
GET /api/v1/onboarding
GET /api/v1/leadership/assessment/result
GET /api/v1/leadership/goals
GET /api/v1/leadership/training
GET /api/v1/business/plans/current
GET /api/v1/team
GET /api/v1/coach-inquiries
```

---

## Global UAT Rules

Every API-connected screen must handle:

- loading state
- success state
- empty/setup state
- validation errors
- unauthorized state
- forbidden/wrong-role state
- not-found state
- server/API failure state
- retry state for AI generation failures

Every request must include:

```text
Accept: application/json
```

Requests with JSON bodies must include:

```text
Content-Type: application/json
```

Protected requests must include:

```text
Authorization: Bearer <token>
```

Frontend must check:

```text
success
```

not only HTTP status.

---

## Required UX/Error States

### 401 Unauthenticated

Expected response:

```json
{
  "success": false,
  "message": "Unauthenticated"
}
```

Expected frontend behavior:

- clear auth session
- redirect to login
- do not leave stale private data visible

### 403 Forbidden

Expected response:

```json
{
  "success": false,
  "message": "Forbidden."
}
```

Expected frontend behavior:

- show wrong-role/no-access state
- redirect team-member users away from `/dashboard`
- do not keep retrying the same leader-only endpoint

### 422 Validation

Expected response:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "field": ["Validation message."]
  }
}
```

Expected frontend behavior:

- show field-level errors
- keep user input
- allow resubmit after correction

### Expected Setup 404

Examples:

```text
No completed leadership assessment found.
No active business plan found.
```

Expected frontend behavior:

- do not show a broken-page error
- render setup empty state with CTA

### AI Generation 502

Expected response:

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["Reason from AI service."]
  }
}
```

Expected frontend behavior:

- show retryable AI error
- keep the existing active generated record visible
- do not replace active plan/strategy/summary/career content on failure

---

## Main Web UAT Flows

## 1. New Leader Full Journey

Test:

```text
1. Register a new leader.
2. Land on dashboard or onboarding start.
3. Complete core information.
4. Add partner/second-in-command if desired.
5. Complete 21-question assessment.
6. View assessment result.
7. Create leadership goals from focus areas.
8. Generate training plan.
9. Create/generate business plan.
10. Generate 5-year strategy.
11. Add team member.
12. Add team-wide goal/strength/gap/culture.
13. Generate team summary.
14. Submit coaching inquiry.
15. Return to dashboard and confirm widgets update.
```

Pass criteria:

- user can complete the flow without manual database changes
- dashboard next action changes as the leader progresses
- no screen depends on admin panel or mobile app

## 2. Existing Leader Resume Flow

Test:

```text
1. Login as existing leader.
2. Refresh page.
3. Confirm token/session restore.
4. Confirm dashboard loads from live API.
5. Open each main section directly by URL.
```

Pass criteria:

- session restore calls `GET /api/v1/me`
- role gating holds
- direct URLs do not show blank shells while data loads

## 3. Password Reset Flow

Test:

```text
1. Submit forgot-password request.
2. Open reset link.
3. Submit new password.
4. Login with new password.
```

Endpoints:

```text
POST /api/v1/forgot-password
POST /api/v1/reset-password
POST /api/v1/login
```

Pass criteria:

- forgot-password success message is generic
- reset validates token/password confirmation
- user can login with new password

## 4. Leader Team Invite Flow

Test:

```text
1. Leader creates team member with email.
2. Leader sends invite.
3. Backend sends invite email.
4. Web app handles the invite link only as a minimal account creation bridge if implemented.
```

Endpoints:

```text
POST /api/v1/team/members
POST /api/v1/team/members/{member}/invite
POST /api/v1/register
```

Current web rule:

- Do not build a team-member web portal.
- After invite account creation, show a simple continue-in-mobile-app state if the route is implemented.

Pass criteria:

- leader can send invite
- invite email failure is shown as retryable
- main web does not route team members into `/member` portal pages

## 5. Public Inquiry Flow

Test:

```text
1. Open public inquiry form.
2. Submit with email.
3. Submit with phone.
4. Submit without email and phone.
```

Endpoint:

```text
POST /api/v1/public/coach-inquiries
```

Pass criteria:

- email or phone is required
- successful public inquiry uses `inquiry_type = public`
- no auth required

## 6. Dashboard Empty Data Flow

Test with a new or partially completed leader:

```text
1. No assessment result.
2. No business plan.
3. No team members.
4. No coaching inquiries.
```

Pass criteria:

- missing assessment shows “take assessment”
- missing business plan shows “create business plan”
- missing team shows “add team members”
- no inquiries shows quiet empty state

---

## Product Concept Acceptance

## Leadership Assessment

Pass criteria:

- Uses 21-question rating assessment.
- Result shows dominant style, scores, core traits, blind spots, and focus areas.
- Does not use “current style / desired style.”

## Leadership Goals

Pass criteria:

- Leadership goals are development goals.
- Business planning is not mixed into leadership goals.
- Goals can be created from assessment focus areas.

## Business Planning

Pass criteria:

- Business plan is a flexible-cycle operating plan.
- It is not forced into calendar-year only.
- Quarterly objectives are business objectives, not leadership development goals.
- Regenerate/version flows keep old versions safe.

## Team Management

Pass criteria:

- Leader sees private category labels.
- Team member category labels are not treated as public data.
- Team strengths/gaps are collective team attributes.
- Per-member skills are not faked locally in leader forms.

## Generated Content

Pass criteria:

- AI-generated vision/brand, business plan, 5-year strategy, team summary, and training/career-related generated records are traceable.
- Failed AI generation does not mutate active generated records.
- Prototype content is visibly marked with `content_status`, `source`, and `requires_client_approval`.

## Coaching Inquiries

Pass criteria:

- Logged-in leader inquiry uses authenticated user context.
- Public inquiry requires contact info.
- Admin UI is not required for main web acceptance.

---

## Cross-Browser And Responsive Checklist

Check at minimum:

```text
Chrome desktop
Safari desktop
Mobile-width browser viewport
Tablet-width browser viewport
```

Responsive expectations:

- text does not overflow buttons/cards
- forms remain usable on mobile-width screens
- dashboard widgets stack cleanly
- tables/lists have mobile-friendly layouts
- dialogs are scrollable and do not trap content off-screen

---

## Phase 10 Smoke Test Commands

These are backend connectivity checks only. The web dev should also perform browser UI tests.

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"
```

## Auth

```bash
curl -s -X GET "$APP_URL/api/v1/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

## Dashboard Sources

```bash
for path in \
  /api/v1/onboarding \
  /api/v1/leadership/goals \
  /api/v1/leadership/training \
  /api/v1/team \
  /api/v1/coach-inquiries
do
  echo "$path"
  curl -s -X GET "$APP_URL$path" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Accept: application/json" | python3 -m json.tool
done
```

Expected:

- all return JSON envelopes
- all successful calls have `success = true`

Expected setup checks:

```bash
curl -s -X GET "$APP_URL/api/v1/leadership/assessment/result" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool

curl -s -X GET "$APP_URL/api/v1/business/plans/current" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- either `200` with data
- or expected setup `404` with clear message

---

## Final Main Web Acceptance Checklist

Before calling main web ready for UAT:

```text
1. Auth/register/login/logout/password reset work.
2. Leader can complete onboarding.
3. Leader can complete leadership assessment and view result.
4. Leader can create goals and training plan.
5. Leader can create/generate business plan and 5-year strategy.
6. Leader can manage team data and invite a team member.
7. Team member web portal is not built in main web.
8. Leader can submit coaching inquiry.
9. Public inquiry form works if included.
10. Dashboard uses real data and recommended next action.
11. Empty/loading/error states are handled.
12. Role gating blocks wrong-role access.
13. AI retry failures do not wipe active generated records.
14. Main web does not call admin API routes.
15. Main web is usable on desktop/tablet/mobile-width browser viewports.
```

