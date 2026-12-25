# Phase 9 API Documentation - Real Main Dashboard

## Scope

Phase 9 replaces the Phase 1 design-only leader main page with real dashboard data.

Build leader-facing dashboard widgets for:

- Onboarding progress
- Leadership assessment status/result
- Leadership goal progress
- Training progress
- Current business plan status
- Team summary/status
- Coaching inquiry status
- Recommended next action

Use this API base URL:

```text
https://api.2pmsuite.com
```

## Phase 9 Endpoints

Phase 9 does not add a new backend dashboard endpoint. The frontend composes the dashboard from existing main-web leader APIs:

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

## Skipped For Current Web App

Do not use admin panel routes for this dashboard.

Do not build team-member/mobile dashboard widgets.

Do not show admin-style oversight data such as:

- attention flags
- admin notes
- internal coaching notes
- leader comparisons
- private admin analytics

The dashboard should help the leader know what to do next. It should not become Angie/admin monitoring UI.

## Auth Requirements

All Phase 9 endpoints are protected.

Required header:

```text
Authorization: Bearer <token>
```

Required header for every request:

```text
Accept: application/json
```

## Role Requirements

For the current main web app, Phase 9 is leader-only.

Allowed:

```text
role = leader
```

Wrong role:

```json
{
  "success": false,
  "message": "Forbidden."
}
```

## Global Response Envelope

Success:

```json
{
  "success": true,
  "message": "Human-readable message.",
  "data": {}
}
```

Failure:

```json
{
  "success": false,
  "message": "Human-readable error.",
  "errors": {}
}
```

Frontend rule:

- Use `Promise.allSettled` or equivalent so one missing section does not break the entire dashboard.
- Treat expected setup `404`s as empty states, not fatal page errors.
- Treat `401` as auth failure and redirect to login.
- Treat `403` as wrong role and route away from dashboard.

Expected setup `404`s:

```text
GET /api/v1/leadership/assessment/result -> No completed leadership assessment found.
GET /api/v1/business/plans/current       -> No active business plan found.
```

---

## Widget Data Map

| Widget | Primary Endpoint | Empty State |
| --- | --- | --- |
| User greeting | `GET /api/v1/me` | Auth/session issue |
| Onboarding progress | `GET /api/v1/onboarding` | Never missing; defaults to first step |
| Assessment result | `GET /api/v1/leadership/assessment/result` | No completed assessment |
| Leadership goals | `GET /api/v1/leadership/goals` | No goals yet |
| Training progress | `GET /api/v1/leadership/training` | `progress.status = needs_setup` |
| Business plan | `GET /api/v1/business/plans/current` | No active plan |
| Team | `GET /api/v1/team` | No members/summary yet |
| Coaching inquiries | `GET /api/v1/coach-inquiries` | No inquiries yet |

## Recommended Fetch Strategy

After leader auth is confirmed:

```ts
const requests = {
  me: api.get('/api/v1/me'),
  onboarding: api.get('/api/v1/onboarding'),
  assessment: api.get('/api/v1/leadership/assessment/result'),
  goals: api.get('/api/v1/leadership/goals'),
  training: api.get('/api/v1/leadership/training'),
  businessPlan: api.get('/api/v1/business/plans/current'),
  team: api.get('/api/v1/team'),
  inquiries: api.get('/api/v1/coach-inquiries'),
}
```

Recommended handling:

- `me` and `onboarding` should be treated as core dashboard requests.
- Assessment and current business plan can validly return setup `404`s.
- Team, goals, training, and inquiries should normally return `200` with empty arrays/statuses.

---

# Endpoint Summaries

## 1. Current User

### Endpoint: me

#### URL

```text
/api/v1/me
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "",
  "data": {
    "user": {
      "id": 14,
      "name": "Ahmed Abdeen",
      "email": "ahmed@example.com",
      "role": "leader",
      "phone": "+15555550123",
      "is_active": true,
      "email_verified_at": null,
      "last_login_at": "2026-06-08T10:00:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Dashboard Use

- greeting/name
- role guard confirmation
- account context

---

## 2. Onboarding Progress

### Endpoint: onboarding.show

#### URL

```text
/api/v1/onboarding
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Onboarding progress retrieved.",
  "data": {
    "onboarding": {
      "id": 3,
      "user_id": 14,
      "status": "in_progress",
      "current_step": "goals",
      "completed_steps": [
        "core_information",
        "partners",
        "leadership_assessment"
      ],
      "last_saved_at": "2026-06-08T10:00:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Dashboard Use

Steps:

```text
core_information
partners
leadership_assessment
goals
training
```

Progress calculation:

```text
completed_steps.length / 5
```

CTA:

- if `status !== complete`, route to `/onboarding`.
- if `current_step` exists, use it to resume the correct step.

---

## 3. Leadership Assessment Result

### Endpoint: leadership-assessment.result

#### URL

```text
/api/v1/leadership/assessment/result
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership assessment result retrieved.",
  "data": {
    "result": {
      "id": 7,
      "leader_id": 14,
      "status": "completed",
      "dominant_style_id": 1,
      "dominant_style": {
        "id": 1,
        "key": "directive",
        "name": "Directive"
      },
      "secondary_style_ids": [2, 3],
      "scores": {},
      "style_scores": [],
      "core_traits": [],
      "blind_spots": [],
      "focus_areas": [],
      "answers": [],
      "result_summary": "Your dominant style is Directive...",
      "started_at": "2026-06-08T10:00:00+00:00",
      "completed_at": "2026-06-08T10:15:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:15:00+00:00"
    }
  }
}
```

#### Empty State

HTTP status: `404`

```json
{
  "success": false,
  "message": "No completed leadership assessment found."
}
```

#### Dashboard Use

Show:

- dominant style name
- completed date
- core traits count
- blind spots count
- focus areas count

CTA:

- if `404`, route to `/dashboard/leadership/assessment`.
- if result exists, route to leadership result/overview.

---

## 4. Leadership Goals

### Endpoint: leadership-goals.index

#### URL

```text
/api/v1/leadership/goals
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership goals retrieved.",
  "data": {
    "goals": [
      {
        "id": 12,
        "leader_id": 14,
        "source_type": "assessment_focus_area",
        "focus_area_id": 5,
        "title": "Build Emotional Intelligence leadership capability",
        "description": "Create a measurable leadership habit that improves Emotional Intelligence.",
        "due_period": "Q3 2026",
        "status": "in_progress",
        "updates": [],
        "completed_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ],
    "progress": {
      "total": 3,
      "completed": 1,
      "percentage": 33.33,
      "status": "in_progress"
    }
  }
}
```

#### Dashboard Use

Use `data.progress` directly.

Recommended display:

- total goals
- completed goals
- percentage
- next active goal where status is `in_progress` or `not_started`

CTA:

- if `progress.total = 0`, route to goals setup.
- otherwise route to leadership goals page.

---

## 5. Leadership Training

### Endpoint: leadership-training.index

#### URL

```text
/api/v1/leadership/training
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership training plan retrieved.",
  "data": {
    "training_plan": {
      "assignable_type": "leader",
      "assignable_id": 14,
      "progress": {
        "total": 6,
        "completed": 2,
        "percentage": 33.33,
        "status": "in_progress"
      },
      "groups": [
        {
          "key": "leadership_style",
          "title": "Leadership Style",
          "progress": {
            "total": 2,
            "completed": 1,
            "percentage": 50,
            "status": "in_progress"
          },
          "assignments": []
        }
      ]
    }
  }
}
```

#### Needs Setup State

When no leader training assignments exist:

```json
{
  "progress": {
    "total": 0,
    "completed": 0,
    "percentage": null,
    "status": "needs_setup"
  }
}
```

#### Dashboard Use

Use `training_plan.progress`.

CTA:

- if `status = needs_setup`, route to training page/generate plan flow.
- otherwise route to training page.

---

## 6. Current Business Plan

### Endpoint: business-plans.current

#### URL

```text
/api/v1/business/plans/current
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Current business plan retrieved.",
  "data": {
    "plan": {
      "id": 9,
      "leader_id": 14,
      "cycle_label": "Aug 2026-Jul 2027",
      "cycle_start_date": "2026-08-01",
      "cycle_end_date": "2027-07-31",
      "status": "active",
      "active_leader_id": 14,
      "active_version_id": 11,
      "active_version": {
        "id": 11,
        "business_plan_id": 9,
        "version_number": 1,
        "summary": "Operating plan summary...",
        "generation_source": "ai",
        "is_active": true,
        "generated_by_ai_job_id": 22,
        "generated_at": "2026-06-08T10:00:00+00:00",
        "objectives": [
          {
            "id": 50,
            "plan_version_id": 11,
            "quarter": "q1",
            "title": "Improve operating cadence",
            "description": "Create consistent meeting and reporting rhythm.",
            "category": "operations",
            "status": "planned",
            "sort_order": 1,
            "created_at": "2026-06-08T10:00:00+00:00",
            "updated_at": "2026-06-08T10:00:00+00:00"
          }
        ],
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "versions": [],
      "check_ins": [],
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Empty State

HTTP status: `404`

```json
{
  "success": false,
  "message": "No active business plan found."
}
```

#### Dashboard Use

Show:

- cycle label/date range
- active version number
- objective count
- objective count by quarter
- open/planned objectives

CTA:

- if `404`, route to business plan creation/generation.
- if plan exists, route to current business plan.

---

## 7. Team Overview

### Endpoint: team.show

#### URL

```text
/api/v1/team
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team retrieved.",
  "data": {
    "members": [],
    "categories": [],
    "team_goals": [],
    "attributes": [],
    "culture": null,
    "org_chart": [],
    "summary": null
  }
}
```

#### Dashboard Use

Show:

- member count
- active/invited/archived member counts
- open team goal count
- whether culture/cadence is set
- latest team summary text if present

CTA:

- if no members, route to team member creation.
- if members exist but no `summary`, route to team summary generation.
- otherwise route to team overview.

Privacy note:

- This is leader-facing, so private team category labels may be present.
- Do not repurpose this payload for team-member/mobile screens.

---

## 8. Coach Inquiries

### Endpoint: coach-inquiries.index

#### URL

```text
/api/v1/coach-inquiries
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Coach inquiries retrieved.",
  "data": {
    "inquiries": [
      {
        "id": 42,
        "inquiry_type": "leader",
        "user_id": 14,
        "leader_id": 14,
        "team_member_id": null,
        "name": "Ahmed Abdeen",
        "email": "ahmed@example.com",
        "phone": "+15555550123",
        "company": null,
        "source_page": "/dashboard/coaching",
        "message": "I need help preparing for my Q3 leadership plan.",
        "status": "open",
        "read_at": null,
        "resolved_at": null,
        "replies": [],
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
  }
}
```

#### Dashboard Use

Show:

- open inquiry count
- in-progress inquiry count
- latest inquiry status/date
- whether there are public admin replies

CTA:

- route to coaching inquiries page/list.
- do not add admin reply controls.

---

# Recommended Next Action Logic

Use this priority order so the dashboard always has one clear primary action.

## 1. Continue Onboarding

Condition:

```text
onboarding.status !== complete
```

Action:

```text
Continue onboarding
```

Route:

```text
/onboarding
```

## 2. Complete Leadership Assessment

Condition:

```text
assessment request returned 404
```

Action:

```text
Take leadership assessment
```

Route:

```text
/dashboard/leadership/assessment
```

## 3. Create Leadership Goals

Condition:

```text
leadership goals progress.total === 0
```

Action:

```text
Create leadership goals
```

Route:

```text
/dashboard/leadership/goals
```

## 4. Generate Training Plan

Condition:

```text
training_plan.progress.status === needs_setup
```

Action:

```text
Generate training plan
```

Route:

```text
/dashboard/leadership/training
```

## 5. Create Business Plan

Condition:

```text
current business plan request returned 404
```

Action:

```text
Create business plan
```

Route:

```text
/dashboard/business
```

## 6. Add Team Members

Condition:

```text
team.members.length === 0
```

Action:

```text
Add team members
```

Route:

```text
/dashboard/team
```

## 7. Generate Team Summary

Condition:

```text
team.members.length > 0 && team.summary === null
```

Action:

```text
Generate team summary
```

Route:

```text
/dashboard/team
```

## 8. Review Open Coaching Inquiries

Condition:

```text
coach inquiries contain open or in_progress records
```

Action:

```text
Review coaching inquiries
```

Route:

```text
/dashboard/coaching
```

## 9. Review Current Plan Or Training

Fallback action:

```text
Review your current plan
```

Route:

```text
/dashboard/business
```

---

# Dashboard Empty State Rules

## Assessment Missing

Do not show an error banner for:

```text
No completed leadership assessment found.
```

Show an empty assessment widget with CTA to take assessment.

## Business Plan Missing

Do not show an error banner for:

```text
No active business plan found.
```

Show an empty business plan widget with CTA to create/generate a plan.

## Training Needs Setup

Do not show this as an API failure:

```text
training_plan.progress.status = needs_setup
```

Show an empty training widget with CTA to generate training plan.

## Team Missing Data

If team response is `200` but arrays are empty/null:

- no members: show add team members CTA
- no culture: show set culture/cadence CTA if useful
- no summary: show generate team summary CTA only after team data exists

## No Coaching Inquiries

Show a quiet empty state:

```text
No coaching inquiries yet.
```

CTA:

```text
Ask Angie a question
```

---

# Common Failure Responses

## Missing Or Invalid Token

HTTP status: `401`

```json
{
  "success": false,
  "message": "Unauthenticated"
}
```

## Wrong Role

HTTP status: `403`

```json
{
  "success": false,
  "message": "Forbidden."
}
```

## Expected Setup Not Found

HTTP status: `404`

```json
{
  "success": false,
  "message": "No completed leadership assessment found."
}
```

Or:

```json
{
  "success": false,
  "message": "No active business plan found."
}
```

---

# Phase 9 Smoke Test Sequence

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"
```

## 1. Current User

```bash
curl -s -X GET "$APP_URL/api/v1/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.user.role = leader`

## 2. Onboarding

```bash
curl -s -X GET "$APP_URL/api/v1/onboarding" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.onboarding.status` exists.
- `data.onboarding.completed_steps` is an array.

## 3. Assessment Result

```bash
curl -s -X GET "$APP_URL/api/v1/leadership/assessment/result" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- Either `200` with `data.result.dominant_style`.
- Or expected setup `404` if no completed assessment.

## 4. Leadership Goals

```bash
curl -s -X GET "$APP_URL/api/v1/leadership/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.progress` exists.

## 5. Leadership Training

```bash
curl -s -X GET "$APP_URL/api/v1/leadership/training" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.training_plan.progress` exists.

## 6. Current Business Plan

```bash
curl -s -X GET "$APP_URL/api/v1/business/plans/current" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- Either `200` with `data.plan.status = active`.
- Or expected setup `404` if no active plan.

## 7. Team

```bash
curl -s -X GET "$APP_URL/api/v1/team" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.members`, `data.team_goals`, and `data.attributes` are arrays.
- `data.summary` can be null.

## 8. Coaching Inquiries

```bash
curl -s -X GET "$APP_URL/api/v1/coach-inquiries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.inquiries` is an array.

---

# Concept Acceptance Checklist

Use this after technical API testing.

## Dashboard Purpose

Pass criteria:

- Dashboard helps the leader know what to do next.
- There is one clear recommended next action.
- Empty states guide the leader to unfinished setup.

Fail criteria:

- Dashboard is only decorative.
- Dashboard shows many stats but no practical next action.

## Missing Data Handling

Pass criteria:

- Missing assessment is shown as “take assessment,” not a broken page.
- Missing business plan is shown as “create business plan,” not a broken page.
- Missing team summary is shown as a setup/generate state.

Fail criteria:

- Expected setup `404`s crash the dashboard.
- Empty arrays render as confusing blank cards.

## Main Web Scope

Pass criteria:

- Dashboard is leader-only.
- Dashboard does not include admin-only oversight data.
- Dashboard does not build team-member/mobile portal views.

Fail criteria:

- Dashboard calls `/admin/api/v1/...`.
- Dashboard exposes attention flags/admin notes.
- Dashboard mixes team-member portal features into main leader dashboard.

## Product Concept

Pass criteria:

- Assessment widget emphasizes dominant style, focus areas, and coaching meaning.
- Business widget treats business plan as flexible-cycle operating plan.
- Team widget treats team summary/goals/attributes as leader team management.
- Coaching widget treats inquiries as support/coaching communication, not admin ticket management.

Fail criteria:

- Assessment widget reintroduces “current style / desired style.”
- Business widget treats business plan as leadership goals.
- Team widget exposes team-member portal data.

