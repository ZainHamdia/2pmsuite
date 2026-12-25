# Phase 5 API Documentation - Business Planning

## Scope

Phase 5 implements leader business planning and strategy workflows:

- Business profile
- Business model selector
- Vision and brand generation
- Flexible-cycle business plan creation/generation
- Current active business plan view
- Quarterly objectives view
- Quarterly check-in form
- Business plan regeneration/versioning
- 5-year strategy generation/view

Use this API base URL:

```text
https://api.2pmsuite.com
```

Phase 5 assumes Phase 1 auth is complete and a leader bearer token is available.

## Phase 5 Endpoints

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

## Auth Requirements

All Phase 5 endpoints are protected.

Required header:

```text
Authorization: Bearer <token>
```

Required headers for every request:

```text
Accept: application/json
```

Required for requests with a JSON body:

```text
Content-Type: application/json
```

## Role Requirements

All Phase 5 endpoints are leader-only.

Allowed:

```text
role = leader
```

Not allowed:

```text
role = team_member
```

Wrong role, HTTP status: `403`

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

- Check `success`, not only HTTP status.
- On `401`, clear token and redirect to login.
- On `403`, show a role/permission error.
- On `404`, show missing setup/current-plan empty state.
- On `422`, show field errors from `errors`.
- On `502 AI generation failed`, show a retryable AI error and do not replace active UI records.

## Product Rules

- Business planning is not leadership goals.
- Business plans are flexible-cycle operating plans, not calendar-year-only plans.
- A leader can have only one active business plan.
- The active plan uses:
  - `status = active`
  - `active_leader_id = leader_id`
- Draft/archived/non-active plans use:
  - `active_leader_id = null`
- Business plan objectives are organized by quarters:
  - `q1`
  - `q2`
  - `q3`
  - `q4`
- Business plan regeneration creates a new active version; it does not overwrite old version history.
- Quarterly check-ins support outcomes:
  - `complete`
  - `delay`
  - `remove`
- 5-year strategy Year 1 is locked to the active business plan.
- If an active business plan changes, existing active 5-year strategy can become `needs_review`.
- AI failures are fail-safe: failed AI jobs are recorded, but active generated records are not replaced.

---

## Shared Value Sets

### Business Plan Status

```text
draft
active
needs_review
archived
```

### Business Plan Objective Status

```text
planned
complete
delayed
removed
```

### Business Plan Quarter

```text
q1
q2
q3
q4
```

### Check-In Outcome

```text
complete
delay
remove
```

Outcome mapping:

```text
complete -> objective status complete
delay    -> objective status delayed
remove   -> objective status removed
```

### 5-Year Strategy Status

```text
draft
active
needs_review
archived
```

### 5-Year Strategy Period

```text
year_1
years_2_3
years_4_5
```

Frontend rule:

- Do not let the user edit/create a custom `year_1` milestone.
- Backend creates `year_1` from the active business plan and marks it `locked: true`.
- User input for strategy generation should only cover `years_2_3` and `years_4_5`.

### Generation Source

```text
user
ai
admin
```

---

## Shared Data Shapes

### Business Profile

```json
{
  "id": 12,
  "leader_id": 14,
  "industry": "Leadership coaching",
  "business_model_id": 1,
  "business_model": {
    "id": 1,
    "key": "coaching_consulting",
    "name": "Coaching / Consulting"
  },
  "employee_count": 5,
  "client_count": 24,
  "revenue_range": "$250k-$500k",
  "revenue_target": "$750k",
  "metadata": {},
  "created_at": "2026-06-07T10:00:00+00:00",
  "updated_at": "2026-06-07T10:10:00+00:00"
}
```

### Business Plan

```json
{
  "id": 40,
  "leader_id": 14,
  "cycle_label": "Aug 2026-Jul 2027",
  "cycle_start_date": "2026-08-01",
  "cycle_end_date": "2027-07-31",
  "status": "active",
  "active_leader_id": 14,
  "active_version_id": 101,
  "active_version": {
    "id": 101,
    "business_plan_id": 40,
    "version_number": 1,
    "previous_version_id": null,
    "summary": "Operating plan summary.",
    "input_snapshot": {},
    "generation_source": "ai",
    "is_active": true,
    "generated_by_ai_job_id": 500,
    "generated_at": "2026-06-07T11:00:00+00:00",
    "objectives": [
      {
        "id": 900,
        "plan_version_id": 101,
        "quarter": "q1",
        "title": "Clarify annual operating priorities",
        "description": "Define top priorities and success measures.",
        "category": "strategy",
        "status": "planned",
        "sort_order": 10,
        "created_at": "2026-06-07T11:00:00+00:00",
        "updated_at": "2026-06-07T11:00:00+00:00"
      }
    ]
  },
  "versions": [],
  "check_ins": [],
  "created_at": "2026-06-07T11:00:00+00:00",
  "updated_at": "2026-06-07T11:00:00+00:00"
}
```

### 5-Year Strategy

```json
{
  "id": 20,
  "leader_id": 14,
  "business_plan_id": 40,
  "status": "active",
  "active_version_id": 70,
  "active_version": {
    "id": 70,
    "five_year_strategy_id": 20,
    "version_number": 1,
    "input_snapshot": {},
    "summary": "High-level five-year roadmap anchored to the active business plan for Year 1.",
    "is_active": true,
    "generated_by_ai_job_id": 510,
    "generated_at": "2026-06-07T11:15:00+00:00",
    "milestones": [
      {
        "id": 300,
        "strategy_version_id": 70,
        "period": "year_1",
        "title": "Execute active business plan",
        "description": "Year 1 is locked to business plan 40.",
        "target_type": "active_business_plan",
        "sort_order": 10,
        "locked": true,
        "created_at": "2026-06-07T11:15:00+00:00",
        "updated_at": "2026-06-07T11:15:00+00:00"
      }
    ]
  },
  "versions": [],
  "created_at": "2026-06-07T11:15:00+00:00",
  "updated_at": "2026-06-07T11:15:00+00:00"
}
```

---

## Endpoint: business-profile.show

### Summary

Get the authenticated leader's business profile. If no profile exists, the backend creates an empty profile.

### URL

```text
/api/v1/business/profile
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Business profile retrieved.",
  "data": {
    "profile": {
      "id": 12,
      "leader_id": 14,
      "industry": "Leadership coaching",
      "business_model_id": 1,
      "business_model": {
        "id": 1,
        "key": "coaching_consulting",
        "name": "Coaching / Consulting",
        "description": "Expert-led advisory, coaching, consulting, or fractional leadership services.",
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null
      },
      "employee_count": 5,
      "client_count": 24,
      "revenue_range": "$250k-$500k",
      "revenue_target": "$750k",
      "metadata": {},
      "created_at": "2026-06-07T10:00:00+00:00",
      "updated_at": "2026-06-07T10:10:00+00:00"
    }
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/business/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: business-profile.update

### Summary

Update the authenticated leader's business profile.

### URL

```text
/api/v1/business/profile
```

### Method

```text
PATCH
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Body JSON:

- `industry`: optional, nullable string, max 255
- `business_model_id`: optional, nullable integer, must exist in `business_models`
- `employee_count`: optional, nullable integer, min 0
- `client_count`: optional, nullable integer, min 0
- `revenue_range`: optional, nullable string, max 255
- `revenue_target`: optional, nullable string, max 255
- `metadata`: optional, nullable object

Frontend rule:

- Use snake_case field names.
- Backend accepts camelCase fallbacks for some fields, but snake_case is the contract.

### Request Body

```json
{
  "industry": "Leadership coaching",
  "business_model_id": 1,
  "employee_count": 5,
  "client_count": 24,
  "revenue_range": "$250k-$500k",
  "revenue_target": "$750k",
  "metadata": {
    "primary_market": "Founder-led service businesses"
  }
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Business profile updated.",
  "data": {
    "profile": {
      "id": 12,
      "leader_id": 14,
      "industry": "Leadership coaching",
      "business_model_id": 1,
      "employee_count": 5,
      "client_count": 24,
      "revenue_range": "$250k-$500k",
      "revenue_target": "$750k",
      "metadata": {
        "primary_market": "Founder-led service businesses"
      }
    }
  }
}
```

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "The given data was invalid.",
  "errors": {
    "business_model_id": ["The selected business model id is invalid."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X PATCH "$APP_URL/api/v1/business/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "industry": "Leadership coaching",
    "business_model_id": 1,
    "employee_count": 5,
    "client_count": 24,
    "revenue_range": "$250k-$500k",
    "revenue_target": "$750k"
  }' | python3 -m json.tool
```

---

## Endpoint: business-models.index

### Summary

List Angie-editable/prototype business model lookup values.

### URL

```text
/api/v1/business/models
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Business models retrieved.",
  "data": {
    "models": [
      {
        "id": 1,
        "key": "coaching_consulting",
        "name": "Coaching / Consulting",
        "description": "Expert-led advisory, coaching, consulting, or fractional leadership services.",
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-07T10:00:00+00:00",
        "updated_at": "2026-06-07T10:00:00+00:00"
      }
    ]
  }
}
```

Frontend expectations:

- Display `name`.
- Save selected ID as `business_model_id`.
- Do not hide prototype records just because `requires_client_approval` is true.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/business/models" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: business-vision-brand.show

### Summary

Get the currently active business vision/brand statement for the authenticated leader.

### URL

```text
/api/v1/business/vision-brand
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Business vision and brand retrieved.",
  "data": {
    "statement": {
      "id": 30,
      "leader_id": 14,
      "version_number": 1,
      "vision_input": "Build a trusted coaching company for founder-led teams.",
      "brand_input": "Practical leadership coaching with operating discipline.",
      "generated_vision": "Vision for 2PM Coaching: build a focused, trusted business with clear growth priorities.",
      "generated_brand": "Brand position: a practical coaching business known for clarity, trust, and measurable client progress.",
      "input_snapshot": {},
      "generation_source": "ai",
      "is_active": true,
      "generated_by_ai_job_id": 500,
      "generated_at": "2026-06-07T11:00:00+00:00",
      "created_at": "2026-06-07T11:00:00+00:00",
      "updated_at": "2026-06-07T11:00:00+00:00"
    }
  }
}
```

If none exists yet:

```json
{
  "success": true,
  "message": "Business vision and brand retrieved.",
  "data": {
    "statement": null
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/business/vision-brand" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: business-vision-brand.generate

### Summary

Generate and store a new active business vision/brand statement. Previous statements are retained but marked inactive.

### URL

```text
/api/v1/business/vision-brand/generate
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Body JSON:

- `vision_input`: optional, nullable string
- `brand_input`: optional, nullable string

### Request Body

```json
{
  "vision_input": "Build a trusted coaching company for founder-led teams.",
  "brand_input": "Practical leadership coaching with operating discipline."
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Business vision and brand generated.",
  "data": {
    "statement": {
      "id": 30,
      "leader_id": 14,
      "version_number": 1,
      "vision_input": "Build a trusted coaching company for founder-led teams.",
      "brand_input": "Practical leadership coaching with operating discipline.",
      "generated_vision": "Vision for 2PM Coaching: build a focused, trusted business with clear growth priorities.",
      "generated_brand": "Brand position: a practical coaching business known for clarity, trust, and measurable client progress.",
      "generation_source": "ai",
      "is_active": true,
      "generated_by_ai_job_id": 500,
      "generated_at": "2026-06-07T11:00:00+00:00"
    }
  }
}
```

### Expected Failure Responses

AI failure, HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["OpenAI response key [generated_vision] must be a non-empty string."]
  }
}
```

Frontend expectations:

- Treat `502` as retryable.
- Do not replace the currently displayed active statement after a failed generation.
- Show `errors.ai[0]` if available.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/business/vision-brand/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "vision_input": "Build a trusted coaching company for founder-led teams.",
    "brand_input": "Practical leadership coaching with operating discipline."
  }' | python3 -m json.tool
```

---

## Endpoint: business-plans.current

### Summary

Get the authenticated leader's current active business plan.

### URL

```text
/api/v1/business/plans/current
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Current business plan retrieved.",
  "data": {
    "plan": {
      "id": 40,
      "leader_id": 14,
      "cycle_label": "Aug 2026-Jul 2027",
      "cycle_start_date": "2026-08-01",
      "cycle_end_date": "2027-07-31",
      "status": "active",
      "active_leader_id": 14,
      "active_version_id": 101,
      "active_version": {
        "id": 101,
        "version_number": 1,
        "summary": "Operating plan summary.",
        "generation_source": "ai",
        "is_active": true,
        "objectives": []
      },
      "versions": [],
      "check_ins": []
    }
  }
}
```

### Expected Failure Responses

No active plan, HTTP status: `404`

```json
{
  "success": false,
  "message": "No active business plan found."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/business/plans/current" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: business-plans.store

### Summary

Create a business plan manually. This can create a draft or active flexible-cycle operating plan.

### URL

```text
/api/v1/business/plans
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Body JSON:

- `cycle_label`: optional, nullable string, max 255
- `cycle_start_date`: optional, nullable date
- `cycle_end_date`: optional, nullable date, must be after or equal to `cycle_start_date`
- `status`: optional, string, one of `draft`, `active`, `needs_review`, `archived`
- `summary`: optional, nullable string
- `objectives`: optional, array
- `objectives.*.quarter`: required when `objectives` is present, one of `q1`, `q2`, `q3`, `q4`
- `objectives.*.title`: required when `objectives` is present, string, max 255
- `objectives.*.description`: optional, nullable string
- `objectives.*.category`: optional, nullable string, max 255
- `objectives.*.status`: optional, one of `planned`, `complete`, `delayed`, `removed`
- `objectives.*.sort_order`: optional, integer

Important:

- If `status` is omitted, backend creates a `draft`.
- If `status` is `active`, backend makes this the only active plan for the leader.
- Creating an active plan can mark existing active 5-year strategies as `needs_review`.

### Request Body

```json
{
  "cycle_label": "Aug 2026-Jul 2027",
  "cycle_start_date": "2026-08-01",
  "cycle_end_date": "2027-07-31",
  "status": "active",
  "summary": "Flexible-cycle operating plan for the next 12 months.",
  "objectives": [
    {
      "quarter": "q1",
      "title": "Clarify operating priorities",
      "description": "Define top priorities and success measures.",
      "category": "strategy",
      "status": "planned",
      "sort_order": 10
    },
    {
      "quarter": "q2",
      "title": "Build growth pipeline",
      "description": "Improve acquisition and retention process.",
      "category": "growth",
      "status": "planned",
      "sort_order": 20
    }
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Business plan created.",
  "data": {
    "plan": {
      "id": 40,
      "leader_id": 14,
      "cycle_label": "Aug 2026-Jul 2027",
      "cycle_start_date": "2026-08-01",
      "cycle_end_date": "2027-07-31",
      "status": "active",
      "active_leader_id": 14,
      "active_version_id": 101,
      "active_version": {
        "id": 101,
        "business_plan_id": 40,
        "version_number": 1,
        "summary": "Flexible-cycle operating plan for the next 12 months.",
        "generation_source": "user",
        "is_active": true,
        "objectives": [
          {
            "id": 900,
            "quarter": "q1",
            "title": "Clarify operating priorities",
            "status": "planned",
            "sort_order": 10
          }
        ]
      }
    }
  }
}
```

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "The given data was invalid.",
  "errors": {
    "cycle_end_date": ["The cycle end date must be a date after or equal to cycle start date."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/business/plans" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "cycle_label": "Aug 2026-Jul 2027",
    "cycle_start_date": "2026-08-01",
    "cycle_end_date": "2027-07-31",
    "status": "active",
    "summary": "Flexible-cycle operating plan for the next 12 months.",
    "objectives": [
      { "quarter": "q1", "title": "Clarify operating priorities", "category": "strategy" },
      { "quarter": "q2", "title": "Build growth pipeline", "category": "growth" }
    ]
  }' | python3 -m json.tool
```

---

## Endpoint: business-plans.generate

### Summary

Generate an AI/prototype business plan. By default, this creates an active business plan.

### URL

```text
/api/v1/business/plans/generate
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Includes all fields from `business-plans.store`, plus generation inputs:

- `annual_objectives`: optional, array of strings, max 255 each
- `constraints`: optional, nullable string
- `growth_priorities`: optional, nullable string
- `capacity_priorities`: optional, nullable string

Important:

- If `status` is omitted, backend sets `status = active`.
- If OpenAI is enabled and generation fails, endpoint returns `502` and does not create a business plan.
- If prototype mode is enabled, backend creates deterministic prototype objectives.

### Request Body

```json
{
  "cycle_label": "2026 Operating Plan",
  "cycle_start_date": "2026-01-01",
  "cycle_end_date": "2026-12-31",
  "growth_priorities": "Increase coaching revenue and improve client retention.",
  "capacity_priorities": "Create repeatable delivery systems.",
  "constraints": "Founder time is limited.",
  "annual_objectives": [
    "Grow client pipeline",
    "Improve operational cadence"
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Business plan generated.",
  "data": {
    "plan": {
      "id": 40,
      "leader_id": 14,
      "cycle_label": "2026 Operating Plan",
      "status": "active",
      "active_leader_id": 14,
      "active_version": {
        "version_number": 1,
        "summary": "AI generated business plan.",
        "generation_source": "ai",
        "is_active": true,
        "generated_by_ai_job_id": 500,
        "objectives": [
          {
            "quarter": "q1",
            "title": "Clarify priorities",
            "status": "planned"
          }
        ]
      }
    }
  }
}
```

### Expected Failure Responses

AI failure, HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["OpenAI response objectives must be a non-empty array."]
  }
}
```

Frontend expectations:

- Treat `502` as retryable.
- Do not show a newly generated plan after failure.
- Refresh `GET /api/v1/business/plans/current` only after successful `201`.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/business/plans/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "cycle_label": "2026 Operating Plan",
    "cycle_start_date": "2026-01-01",
    "cycle_end_date": "2026-12-31",
    "growth_priorities": "Increase coaching revenue and improve client retention.",
    "capacity_priorities": "Create repeatable delivery systems.",
    "constraints": "Founder time is limited."
  }' | python3 -m json.tool
```

---

## Endpoint: business-plans.show

### Summary

Get one business plan owned by the authenticated leader.

### URL

```text
/api/v1/business/plans/{plan}
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Path params:

- `plan`: required, integer, business plan ID owned by authenticated leader

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Business plan retrieved.",
  "data": {
    "plan": {
      "id": 40,
      "leader_id": 14,
      "cycle_label": "2026 Operating Plan",
      "status": "active",
      "active_version": {
        "id": 101,
        "version_number": 1,
        "objectives": []
      },
      "versions": [],
      "check_ins": []
    }
  }
}
```

### Expected Failure Responses

Plan missing or belongs to another leader, HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
PLAN_ID="<plan_id>"

curl -s -X GET "$APP_URL/api/v1/business/plans/$PLAN_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: business-plan-check-ins.store

### Summary

Submit a quarterly check-in for a business plan's active version. Check-in outcomes update objective statuses.

### URL

```text
/api/v1/business/plans/{plan}/check-ins
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Path params:

- `plan`: required, integer, business plan ID owned by authenticated leader

Body JSON:

- `quarter`: required, string, one of `q1`, `q2`, `q3`, `q4`
- `notes`: optional, nullable string
- `items`: required, array, min 1
- `items.*.objective_id`: required, integer, must belong to the active business plan version
- `items.*.outcome`: required, string, one of `complete`, `delay`, `remove`
- `items.*.notes`: optional, nullable string

Important:

- All checked objectives must belong to the plan's active version.
- `complete` sets objective status to `complete`.
- `delay` sets objective status to `delayed`.
- `remove` sets objective status to `removed`.

### Request Body

```json
{
  "quarter": "q1",
  "notes": "Q1 check-in after reviewing priorities.",
  "items": [
    {
      "objective_id": 900,
      "outcome": "complete",
      "notes": "Finished as planned."
    },
    {
      "objective_id": 901,
      "outcome": "delay",
      "notes": "Needs to move later because hiring took longer."
    },
    {
      "objective_id": 902,
      "outcome": "remove",
      "notes": "No longer relevant."
    }
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Business plan check-in submitted.",
  "data": {
    "check_in": {
      "id": 77,
      "business_plan_id": 40,
      "plan_version_id": 101,
      "quarter": "q1",
      "submitted_by_user_id": 14,
      "notes": "Q1 check-in after reviewing priorities.",
      "submitted_at": "2026-06-07T12:00:00+00:00",
      "items": [
        {
          "id": 800,
          "check_in_id": 77,
          "objective_id": 900,
          "outcome": "complete",
          "notes": "Finished as planned.",
          "objective": {
            "id": 900,
            "status": "complete"
          }
        }
      ]
    },
    "plan": {
      "id": 40,
      "active_version": {
        "id": 101,
        "objectives": [
          {
            "id": 900,
            "status": "complete"
          }
        ]
      }
    }
  }
}
```

### Expected Failure Responses

Objective not part of active version, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "items": ["All check-in objectives must belong to the active business plan version."]
  }
}
```

Plan missing or belongs to another leader, HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
PLAN_ID="<plan_id>"
OBJECTIVE_ID="<objective_id>"

curl -s -X POST "$APP_URL/api/v1/business/plans/$PLAN_ID/check-ins" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"quarter\": \"q1\",
    \"notes\": \"Q1 check-in.\",
    \"items\": [
      { \"objective_id\": $OBJECTIVE_ID, \"outcome\": \"complete\", \"notes\": \"Done.\" }
    ]
  }" | python3 -m json.tool
```

---

## Endpoint: business-plans.regenerate

### Summary

Regenerate a business plan after check-in feedback. This creates a new active version and keeps old version history.

### URL

```text
/api/v1/business/plans/{plan}/regenerate
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Path params:

- `plan`: required, integer, business plan ID owned by authenticated leader

Body JSON:

- `summary`: optional, nullable string

Behavior:

- Requires the plan to have an active version.
- Old active version becomes inactive.
- New version gets `previous_version_id`.
- Removed objectives are dropped from the regenerated version.
- Delayed objectives move to the next quarter and return to `planned`.
- If OpenAI is enabled and fails, endpoint returns `502` and does not replace the active version.

### Request Body

```json
{
  "summary": "Regenerated after Q1 check-in."
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Business plan regenerated.",
  "data": {
    "plan": {
      "id": 40,
      "active_version_id": 102,
      "active_version": {
        "id": 102,
        "version_number": 2,
        "previous_version_id": 101,
        "summary": "Regenerated after Q1 check-in.",
        "generation_source": "ai",
        "is_active": true,
        "objectives": []
      },
      "versions": [
        {
          "id": 101,
          "version_number": 1,
          "is_active": false
        },
        {
          "id": 102,
          "version_number": 2,
          "is_active": true
        }
      ]
    }
  }
}
```

### Expected Failure Responses

AI failure, HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["OpenAI response key [summary] must be a string."]
  }
}
```

No active version, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "plan": ["Business plan must have an active version before regeneration."]
  }
}
```

Frontend expectations:

- Treat `502` as retryable.
- Keep displaying the old active version after failure.
- On success, replace the displayed active version with returned `data.plan.active_version`.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
PLAN_ID="<plan_id>"

curl -s -X POST "$APP_URL/api/v1/business/plans/$PLAN_ID/regenerate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"summary":"Regenerated after Q1 check-in."}' | python3 -m json.tool
```

---

## Endpoint: five-year-strategy.show

### Summary

Get the authenticated leader's current 5-year strategy.

### URL

```text
/api/v1/business/five-year-strategy
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Five-year strategy retrieved.",
  "data": {
    "strategy": {
      "id": 20,
      "leader_id": 14,
      "business_plan_id": 40,
      "status": "active",
      "active_version_id": 70,
      "business_plan": {
        "id": 40,
        "active_version": {
          "id": 101,
          "objectives": []
        }
      },
      "active_version": {
        "id": 70,
        "version_number": 1,
        "summary": "High-level five-year roadmap.",
        "is_active": true,
        "milestones": [
          {
            "id": 300,
            "period": "year_1",
            "title": "Execute active business plan",
            "target_type": "active_business_plan",
            "locked": true
          },
          {
            "id": 301,
            "period": "years_2_3",
            "title": "Scale the operating model",
            "locked": false
          },
          {
            "id": 302,
            "period": "years_4_5",
            "title": "Position for durable market leadership",
            "locked": false
          }
        ]
      },
      "versions": []
    }
  }
}
```

### Expected Failure Responses

No strategy, HTTP status: `404`

```json
{
  "success": false,
  "message": "No five-year strategy found."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/business/five-year-strategy" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: five-year-strategy.generate

### Summary

Generate a 5-year strategy from the active business plan. Year 1 is locked to the active business plan.

### URL

```text
/api/v1/business/five-year-strategy/generate
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Body JSON:

- `summary`: optional, nullable string
- `milestones`: optional, array
- `milestones.*.period`: required when `milestones` is present, one of `years_2_3`, `years_4_5`
- `milestones.*.title`: optional, nullable string, max 255
- `milestones.*.description`: optional, nullable string
- `milestones.*.target_type`: optional, nullable string, max 255

Precondition:

- Leader must have an active business plan with an active version.

Important:

- Do not send `year_1` milestones. Backend creates locked Year 1 from the active business plan.
- If OpenAI is enabled and fails, endpoint returns `502` and does not replace active strategy content.

### Request Body

```json
{
  "summary": "Five-year growth path anchored to the current operating plan.",
  "milestones": [
    {
      "period": "years_2_3",
      "title": "Scale the operating model",
      "description": "Expand delivery systems, capacity, and client growth beyond the active plan year.",
      "target_type": "growth_systems"
    },
    {
      "period": "years_4_5",
      "title": "Position for durable market leadership",
      "description": "Build long-range brand, team, and market position.",
      "target_type": "long_range_positioning"
    }
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Five-year strategy generated.",
  "data": {
    "strategy": {
      "id": 20,
      "leader_id": 14,
      "business_plan_id": 40,
      "status": "active",
      "active_version": {
        "version_number": 1,
        "summary": "Five-year growth path anchored to the current operating plan.",
        "milestones": [
          {
            "period": "year_1",
            "title": "Execute active business plan",
            "target_type": "active_business_plan",
            "locked": true
          },
          {
            "period": "years_2_3",
            "title": "Scale the operating model",
            "locked": false
          },
          {
            "period": "years_4_5",
            "title": "Position for durable market leadership",
            "locked": false
          }
        ]
      }
    }
  }
}
```

### Expected Failure Responses

No active business plan, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "business_plan": ["Create an active business plan before generating a five-year strategy."]
  }
}
```

AI failure, HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["OpenAI response did not include usable years_2_3 or years_4_5 milestones."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/business/five-year-strategy/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "summary": "Five-year growth path anchored to the current operating plan.",
    "milestones": [
      {
        "period": "years_2_3",
        "title": "Scale the operating model",
        "description": "Expand delivery systems, capacity, and client growth beyond the active plan year.",
        "target_type": "growth_systems"
      },
      {
        "period": "years_4_5",
        "title": "Position for durable market leadership",
        "description": "Build long-range brand, team, and market position.",
        "target_type": "long_range_positioning"
      }
    ]
  }' | python3 -m json.tool
```

---

## Endpoint: five-year-strategy.regenerate

### Summary

Regenerate the current 5-year strategy. This creates a new active strategy version while keeping previous versions.

### URL

```text
/api/v1/business/five-year-strategy/regenerate
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Same body and preconditions as `five-year-strategy.generate`.

### Request Body

```json
{
  "summary": "Updated five-year strategy after business plan changes.",
  "milestones": [
    {
      "period": "years_2_3",
      "title": "Build scalable operating cadence"
    },
    {
      "period": "years_4_5",
      "title": "Expand market leadership"
    }
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Five-year strategy regenerated.",
  "data": {
    "strategy": {
      "id": 20,
      "status": "active",
      "active_version": {
        "version_number": 2,
        "summary": "Updated five-year strategy after business plan changes.",
        "is_active": true,
        "milestones": [
          {
            "period": "year_1",
            "title": "Execute active business plan",
            "locked": true
          }
        ]
      },
      "versions": []
    }
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/business/five-year-strategy/regenerate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "summary": "Updated five-year strategy after business plan changes.",
    "milestones": [
      { "period": "years_2_3", "title": "Build scalable operating cadence" },
      { "period": "years_4_5", "title": "Expand market leadership" }
    ]
  }' | python3 -m json.tool
```

---

## Recommended Frontend Flow

### Business Setup Flow

1. `GET /api/v1/business/models`
2. `GET /api/v1/business/profile`
3. Save profile with `PATCH /api/v1/business/profile`
4. `GET /api/v1/business/vision-brand`
5. Generate with `POST /api/v1/business/vision-brand/generate`

### Business Plan Flow

1. `GET /api/v1/business/plans/current`
2. If `404`, show create/generate business plan empty state.
3. To generate: `POST /api/v1/business/plans/generate`
4. To manually create: `POST /api/v1/business/plans`
5. Render `active_version.objectives` grouped by `quarter`.
6. Show `versions` as history if needed.

### Quarterly Check-In Flow

1. Use current plan's `active_version.objectives`.
2. Let the leader choose one outcome per checked objective:
   - `complete`
   - `delay`
   - `remove`
3. Submit `POST /api/v1/business/plans/{plan}/check-ins`.
4. Render returned plan/objective statuses.
5. Offer regenerate after check-in.
6. On regenerate success, show new active version.

### 5-Year Strategy Flow

1. Ensure there is an active business plan.
2. `GET /api/v1/business/five-year-strategy`
3. If `404`, show Generate 5-Year Strategy CTA.
4. Generate with `POST /api/v1/business/five-year-strategy/generate`.
5. Render milestones by period.
6. Treat `year_1` as locked/read-only and linked to active business plan.
7. If strategy status is `needs_review`, show regenerate CTA.

---

## Full cURL Smoke Test

This smoke test creates a leader, saves business profile, generates vision/brand, generates an active plan, submits a check-in, regenerates the plan, and generates a 5-year strategy.

```bash
export APP_URL="https://api.2pmsuite.com"
export EMAIL="phase5-test-$(date +%s)@example.com"
export PASSWORD="password123"

TOKEN=$(curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"name\":\"Phase 5 Test Leader\",
    \"email\":\"$EMAIL\",
    \"password\":\"$PASSWORD\",
    \"password_confirmation\":\"$PASSWORD\",
    \"role\":\"leader\",
    \"business_name\":\"Phase 5 Test Co\",
    \"title\":\"Founder\"
  }" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["token"])')

MODEL_ID=$(curl -s -X GET "$APP_URL/api/v1/business/models" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["models"][0]["id"])')

curl -s -X PATCH "$APP_URL/api/v1/business/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"industry\":\"Leadership coaching\",
    \"business_model_id\":$MODEL_ID,
    \"employee_count\":5,
    \"client_count\":24,
    \"revenue_range\":\"$250k-$500k\",
    \"revenue_target\":\"$750k\"
  }" | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/business/vision-brand/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "vision_input":"Build a trusted coaching company for founder-led teams.",
    "brand_input":"Practical leadership coaching with operating discipline."
  }' | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/business/plans/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "cycle_label":"2026 Operating Plan",
    "cycle_start_date":"2026-01-01",
    "cycle_end_date":"2026-12-31",
    "growth_priorities":"Increase coaching revenue and improve client retention.",
    "capacity_priorities":"Create repeatable delivery systems.",
    "constraints":"Founder time is limited."
  }' > /tmp/phase5-plan.json

cat /tmp/phase5-plan.json | python3 -m json.tool

PLAN_ID=$(python3 - <<'PY'
import json
data = json.load(open("/tmp/phase5-plan.json"))
print(data["data"]["plan"]["id"])
PY
)

OBJECTIVE_ID=$(python3 - <<'PY'
import json
data = json.load(open("/tmp/phase5-plan.json"))
print(data["data"]["plan"]["active_version"]["objectives"][0]["id"])
PY
)

curl -s -X POST "$APP_URL/api/v1/business/plans/$PLAN_ID/check-ins" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"quarter\":\"q1\",
    \"notes\":\"Q1 check-in.\",
    \"items\":[
      {\"objective_id\":$OBJECTIVE_ID,\"outcome\":\"complete\",\"notes\":\"Done.\"}
    ]
  }" | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/business/plans/$PLAN_ID/regenerate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"summary":"Regenerated after Q1 check-in."}' | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/business/five-year-strategy/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "summary":"Five-year growth path anchored to the current operating plan.",
    "milestones":[
      {"period":"years_2_3","title":"Scale the operating model"},
      {"period":"years_4_5","title":"Expand market leadership"}
    ]
  }' | python3 -m json.tool
```

Expected smoke-test result:

- Business profile saves.
- Vision/brand statement is active.
- Business plan generation returns `201`.
- Current plan is active and has `active_leader_id = leader_id`.
- Objectives are grouped by quarters.
- Check-in returns `201` and updates objective status.
- Regeneration returns a new active version.
- 5-year strategy returns `year_1` milestone with `locked: true` and `target_type: active_business_plan`.

---

## Phase 5 Frontend Acceptance Checklist

Technical checks:

- `GET /business/models` returns lookup values.
- `GET /business/profile` loads or creates empty profile.
- `PATCH /business/profile` saves profile fields.
- `GET /business/vision-brand` handles `statement: null`.
- `POST /business/vision-brand/generate` creates active statement.
- `GET /business/plans/current` handles `404` empty state.
- `POST /business/plans` creates a manual plan.
- `POST /business/plans/generate` creates active generated plan.
- `GET /business/plans/{plan}` enforces ownership.
- `POST /business/plans/{plan}/check-ins` updates objective statuses.
- `POST /business/plans/{plan}/regenerate` creates a new active version.
- `GET /business/five-year-strategy` handles `404` empty state.
- `POST /business/five-year-strategy/generate` creates strategy from active plan.
- `POST /business/five-year-strategy/regenerate` creates a new active strategy version.
- `422`, `403`, `404`, and `502` states are handled.

Concept checks:

- Business planning is not mixed with leadership goals.
- Planning cycle supports flexible dates, not only calendar year.
- Only one active business plan exists for the leader.
- Business plan is displayed as an operating plan with quarters.
- Check-in outcomes support complete, delay, and remove.
- Regeneration preserves version history.
- AI failure does not replace active plan/strategy/vision records.
- 5-year strategy Year 1 is locked to active business plan.
- 5-year strategy does not become a duplicate annual operating plan.

