# Frontend Phased Implementation Plan

## Scope

This plan covers the main web frontend only.

Out of scope for this plan:

- Admin portal
- Mobile app
- Native mobile-specific flows
- Admin-only reporting screens

Main API base URL:

```text
https://api.elevate.turbox.dev
```

Frontend public domain:

```text
https://2pmsuite.com
```

User API prefix:

```text
/api/v1
```

Admin API prefix is intentionally excluded from this main-web plan:

```text
/admin/api/v1
```

## Global Frontend Rules

- Build phase by phase. Do not build the whole app in one pass.
- Each phase should be independently testable before moving forward.
- Keep admin and mobile screens out until the main web app is accepted.
- Keep API response envelopes unchanged:

```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "...", "errors": { } }
```

- Always check `success`, not only HTTP status.
- Respect role boundaries:
  - Leaders use leader/business/team/coaching screens.
  - Team members use only member portal screens.
  - Team member screens must never show private leader category labels.
- Business plans are operating plans, not leadership goals.
- Leadership assessment is the 21-question Revision 2 flow, not current-style/desired-style.
- AI generation failures should be shown as safe retryable errors, not treated as frontend crashes.

## Phase 0 - App Foundation

Purpose:

Set up the project foundation before implementing product screens.

Build:

- Frontend app structure
- API client
- Environment config for API base URL
- Auth token storage
- Auth route guards
- Public/protected route structure
- Shared layout shell
- Shared form components
- Shared loading, empty, error, and validation states
- Response envelope handling

Acceptance criteria:

- App boots without backend data assumptions.
- API client can call the live API base URL.
- Protected routes redirect unauthenticated users.
- Authenticated routes can read an existing token.
- API errors display consistently.

Suggested tests:

- Load app.
- Call a simple public endpoint or health-style API request if available.
- Visit protected route while logged out.
- Confirm redirect to login.

## Phase 1 - Auth And Main Page Shell

Purpose:

Implement only authentication and the first authenticated landing page. The main page is design-only in this phase.

Build:

- Login page
- Register page
- Forgot password page
- Reset password page
- Logout
- Authenticated route guard
- Main page shell after login/register
- Design-only main page placeholder

Do not build yet:

- Real dashboard widgets
- Onboarding screens
- Assessment screens
- Business planning screens
- Team screens

Backend endpoints:

```text
POST /api/v1/login
POST /api/v1/register
POST /api/v1/forgot-password
POST /api/v1/reset-password
GET  /api/v1/me
POST /api/v1/logout
```

Acceptance criteria:

- New leader can register.
- Existing user can login.
- Auth token is stored safely.
- `GET /api/v1/me` confirms the logged-in user.
- User lands on the main page after login/register.
- Logout clears the token and returns to login.
- Forgot/reset password forms submit successfully.
- Main page is visually designed but does not need real dashboard data yet.

## Phase 2 - Leader Profile And Onboarding

Purpose:

Let a leader complete basic setup and onboarding progress.

Build:

- Leader profile screen
- Business/practice identity fields
- Partner / second-in-command management
- Onboarding progress screen
- Complete-step actions

Backend endpoints:

```text
GET   /api/v1/leader/profile
PATCH /api/v1/leader/profile
GET   /api/v1/leader/partners
POST  /api/v1/leader/partners
PATCH /api/v1/leader/partners/{partner}
DELETE /api/v1/leader/partners/{partner}
GET   /api/v1/onboarding
PATCH /api/v1/onboarding
POST  /api/v1/onboarding/complete-step
```

Acceptance criteria:

- Leader profile loads and saves.
- Business/practice identity can be edited.
- Partners are first-class records, not metadata-only.
- Partner role types display clearly:
  - `partner`
  - `second_in_command`
  - `prospective_partner`
- Onboarding progress updates by stable step keys.
- Onboarding status remains separate from assessment/business planning.

## Phase 3 - Leadership Assessment

Purpose:

Implement the Revision 2 leadership assessment and results flow.

Build:

- Assessment intro
- 21-question assessment flow
- Draft answer saving
- Complete assessment action
- Assessment result page
- Dominant style display
- Style scores
- Core traits
- Blind spots
- Focus areas

Backend endpoints:

```text
GET   /api/v1/leadership/styles
GET   /api/v1/leadership/assessment
POST  /api/v1/leadership/assessment/attempts
GET   /api/v1/leadership/assessment/attempts/{attempt}
PATCH /api/v1/leadership/assessment/attempts/{attempt}
POST  /api/v1/leadership/assessment/attempts/{attempt}/complete
GET   /api/v1/leadership/assessment/result
```

Acceptance criteria:

- Assessment renders 21 questions.
- Assessment does not ask for current style or desired style.
- Completing the assessment returns:
  - dominant style
  - scores
  - core traits
  - blind spots
  - focus areas
- Result page explains coaching meaning, not only raw numbers.
- Retaking assessment does not erase previous backend history.

## Phase 4 - Leadership Goals And Training

Purpose:

Turn assessment output into leadership development work.

Build:

- Focus areas list
- Create leadership goal from focus area
- Create custom leadership goal
- Leadership goals list/detail/edit
- Goal progress updates
- Training plan screen
- Generate training plan action
- Training assignment progress
- Training reflection form

Backend endpoints:

```text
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

Acceptance criteria:

- Focus areas can become leadership goals.
- Leadership goals remain development-focused.
- Business objectives do not appear as leadership goals.
- Training is grouped by:
  - Leadership Style
  - Focus Areas
  - Leadership Goals
- Training progress is visible.

## Phase 5 - Business Planning

Purpose:

Implement leader business planning and strategy workflows.

Build:

- Business profile
- Business model selector
- Vision and brand generation
- Flexible-cycle business plan creation/generation
- Current active business plan view
- Quarterly objectives view
- Quarterly check-in form
- Business plan regeneration
- 5-year strategy generation/view

Backend endpoints:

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

Acceptance criteria:

- Planning cycle supports flexible dates, not only calendar year.
- Active business plan is returned as current.
- Business plan is displayed as an operating plan with quarters.
- Check-in outcomes support:
  - complete
  - delay
  - remove
- Regeneration creates a new version.
- 5-year strategy year 1 is locked to the active business plan.
- AI generation errors show retryable UI and do not replace active content.

## Phase 6 - Team Management

Purpose:

Build the leader-facing team management area.

Build:

- Team overview
- Team member list
- Team member create/edit/archive
- Invite team member
- Private team member category assignment
- Leader-assigned member goals
- Team-wide goals
- Team strengths
- Team gaps
- Culture/cadence setup
- Team summary generation

Backend endpoints:

```text
GET   /api/v1/team
POST  /api/v1/team/members
GET   /api/v1/team/members/{member}
PATCH /api/v1/team/members/{member}
DELETE /api/v1/team/members/{member}
POST  /api/v1/team/members/{member}/invite
POST  /api/v1/team/members/{member}/goals
PATCH /api/v1/team/members/{member}/goals/{goal}
GET   /api/v1/team/goals
POST  /api/v1/team/goals
PATCH /api/v1/team/goals/{goal}
GET   /api/v1/team/attributes
POST  /api/v1/team/attributes
DELETE /api/v1/team/attributes/{attribute}
GET   /api/v1/team/culture
PATCH /api/v1/team/culture
GET   /api/v1/team/summary
POST  /api/v1/team/summary/generate
```

Acceptance criteria:

- Leader can build and manage team.
- Leader can assign private team member categories.
- Leader sees private category labels.
- Team member invite emails are triggered by the backend.
- Team-wide goals, strengths, and gaps are separate from individual member data.
- Weak/no-process culture states are supported.
- Team summary is traceable to generated content.

## Phase 7 - Team Member Web Portal

Purpose:

Implement the limited private team member web portal. This is still web, not mobile.

Build:

- Invite acceptance registration flow
- Team member home
- Member profile
- Assigned goals
- Self-created goals
- Member training
- Career path view
- Career path generation

Backend endpoints:

```text
POST  /api/v1/register
GET   /api/v1/member/home
GET   /api/v1/member/profile
PATCH /api/v1/member/profile
GET   /api/v1/member/goals
POST  /api/v1/member/goals
PATCH /api/v1/member/goals/{goal}
GET   /api/v1/member/training
GET   /api/v1/member/career-path
POST  /api/v1/member/career-path/generate
```

Invite registration link format:

```text
https://2pmsuite.com/register?invite_token={token}&email={email}
```

Acceptance criteria:

- Team member can register using invite token.
- Team member role is `team_member`.
- Team member cannot access leader profile/team routes.
- Member home shows only member-safe data.
- Member profile does not include:
  - category key
  - category label
  - category_id
  - leader internal ratings
  - admin notes
- Assigned goals and self goals remain separate.
- Career path generation works and handles AI failure safely.

## Phase 8 - Coaching Inquiries

Purpose:

Allow leaders and public prospects to submit coaching inquiries.

Build:

- Logged-in coaching inquiry form
- User inquiry list
- Public inquiry form if needed on main site
- Email-linked inquiry detail placeholder route

Backend endpoints:

```text
GET  /api/v1/coach-inquiries
POST /api/v1/coach-inquiries
POST /api/v1/public/coach-inquiries
```

Frontend routes expected by backend email links:

```text
/coach-inquiries/{id}
```

Acceptance criteria:

- Logged-in leader can submit inquiry without re-entering profile email.
- Public inquiry requires contact info.
- Inquiry submission does not require admin UI in this phase.
- Public inquiry and logged-in inquiry are visually distinct where needed.

## Phase 9 - Real Main Dashboard

Purpose:

Replace the Phase 1 design-only main page with real leader dashboard data.

Build:

- Onboarding progress widget
- Assessment status/result widget
- Leadership goal progress widget
- Training progress widget
- Current business plan status widget
- Team summary widget
- Coaching inquiry status widget
- Recommended next action area

Suggested backend endpoints:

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

Acceptance criteria:

- Dashboard helps the leader know what to do next.
- Dashboard does not duplicate admin oversight.
- Empty states guide the leader to the next unfinished phase.
- Dashboard remains useful even when assessment/business/team data is missing.

## Phase 10 - Main Web UAT Polish

Purpose:

Stabilize the main web app before starting admin portal or mobile app.

Build/check:

- Empty states
- Loading states
- Validation messages
- Permission errors
- API failure states
- AI generation retry states
- Email-link flows
- Password reset flow
- Invite registration flow
- Responsive desktop/tablet behavior
- Basic mobile responsiveness for web only
- Cross-browser smoke testing

Acceptance criteria:

- A new leader can register and move through the full main-web journey.
- A leader can invite a team member.
- A team member can register and use the member portal.
- Team member privacy rules hold.
- Business planning and leadership goals remain separate.
- AI-generated content is traceable and safe on failure.
- Main web is ready for frontend UAT.

## Testing After Each Phase

Run two layers of testing after every phase:

1. Technical API/frontend testing:
   - Routes load.
   - Forms submit.
   - API calls use correct method/path/payload.
   - Validation errors display.
   - Auth guards work.
   - Loading/error states work.

2. Product concept testing:
   - Returned data matches the 2PM Suite concept.
   - Role boundaries hold.
   - Team member privacy holds.
   - Leadership assessment follows Revision 2.
   - Business planning is not mixed with leadership goals.
   - Generated content remains traceable.

Use these backend references while testing:

```text
RULES/TESTING_WORKFLOW.md
RULES/CONCEPT_ACCEPTANCE_TESTING.md
RULES/BACKEND_PHASED_IMPLEMENTATION_PLAN.md
```

## Recommended Frontend Phase Order

```text
Phase 0  App Foundation
Phase 1  Auth And Main Page Shell
Phase 2  Leader Profile And Onboarding
Phase 3  Leadership Assessment
Phase 4  Leadership Goals And Training
Phase 5  Business Planning
Phase 6  Team Management
Phase 7  Team Member Web Portal
Phase 8  Coaching Inquiries
Phase 9  Real Main Dashboard
Phase 10 Main Web UAT Polish
```

After Phase 10 is accepted, start a separate plan for:

```text
Admin portal
Mobile app
```
