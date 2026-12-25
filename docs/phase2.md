# Phase 2 API Documentation - Leader Profile And Onboarding

## Scope

Phase 2 lets an authenticated leader complete basic setup:

- Leader profile
- Business/practice identity
- Partner / second-in-command records
- Onboarding progress
- Onboarding step completion

Use this API base URL:

```text
https://api.2pmsuite.com
```

Phase 2 assumes Phase 1 auth is already implemented and a bearer token is available.

## Phase 2 Endpoints

```text
GET    /api/v1/leader/profile
PATCH  /api/v1/leader/profile
GET    /api/v1/leader/partners
POST   /api/v1/leader/partners
PATCH  /api/v1/leader/partners/{partner}
DELETE /api/v1/leader/partners/{partner}
GET    /api/v1/onboarding
PATCH  /api/v1/onboarding
POST   /api/v1/onboarding/complete-step
```

## Auth Requirements

All Phase 2 endpoints are protected.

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

All Phase 2 endpoints are leader-only.

Allowed:

```text
role = leader
```

Not allowed:

```text
role = team_member
```

If a team member calls a leader-only Phase 2 endpoint, the API returns:

HTTP status: `403`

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
- On `422`, show field errors from `errors`.

---

## Endpoint: leader-profile.show

### Summary

Get the authenticated leader's profile. If a leader profile does not exist yet, the backend creates an empty one.

### URL

```text
/api/v1/leader/profile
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
  "message": "Leader profile retrieved.",
  "data": {
    "profile": {
      "id": 10,
      "user_id": 14,
      "business_name": "2PM Coaching",
      "title": "Founder",
      "phone": "+15550100",
      "location": "New York, NY",
      "website": "https://2pmsuite.com",
      "metadata": {},
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T10:55:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Missing/invalid token, HTTP status: `401`

```json
{
  "message": "Unauthenticated."
}
```

Team member or wrong role, HTTP status: `403`

```json
{
  "success": false,
  "message": "Forbidden."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/leader/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leader-profile.update

### Summary

Update the authenticated leader's business/practice identity fields.

### URL

```text
/api/v1/leader/profile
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

- `business_name`: optional, string, max 255
- `title`: optional, string, max 255
- `phone`: optional, string, max 50
- `location`: optional, string, max 255
- `website`: optional, string, max 255
- `metadata`: optional, object

Frontend rule:

- Use `business_name`, not `businessName`, in new frontend code.
- The backend accepts `businessName` as a fallback, but snake_case is the API contract.

### Request Body

```json
{
  "business_name": "2PM Coaching",
  "title": "Founder",
  "phone": "+15550100",
  "location": "New York, NY",
  "website": "https://2pmsuite.com",
  "metadata": {
    "preferred_contact_method": "email"
  }
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leader profile updated.",
  "data": {
    "profile": {
      "id": 10,
      "user_id": 14,
      "business_name": "2PM Coaching",
      "title": "Founder",
      "phone": "+15550100",
      "location": "New York, NY",
      "website": "https://2pmsuite.com",
      "metadata": {
        "preferred_contact_method": "email"
      },
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T10:56:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "website": [
      "The website field must not be greater than 255 characters."
    ]
  }
}
```

Forbidden, HTTP status: `403`

```json
{
  "success": false,
  "message": "Forbidden."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X PATCH "$APP_URL/api/v1/leader/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "business_name": "2PM Coaching",
    "title": "Founder",
    "phone": "+15550100",
    "location": "New York, NY",
    "website": "https://2pmsuite.com"
  }' | python3 -m json.tool
```

---

## Endpoint: leader-partners.index

### Summary

List partner, second-in-command, and prospective partner records for the authenticated leader.

### URL

```text
/api/v1/leader/partners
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
  "message": "Leader partners retrieved.",
  "data": {
    "partners": [
      {
        "id": 1,
        "leader_id": 14,
        "name": "Pat Partner",
        "role_type": "partner",
        "email": "pat@example.com",
        "notes": "Equity partner",
        "sort_order": 1,
        "created_at": "2026-06-07T10:57:00+00:00",
        "updated_at": "2026-06-07T10:57:00+00:00"
      },
      {
        "id": 2,
        "leader_id": 14,
        "name": "Sam Second",
        "role_type": "second_in_command",
        "email": null,
        "notes": null,
        "sort_order": 2,
        "created_at": "2026-06-07T10:58:00+00:00",
        "updated_at": "2026-06-07T10:58:00+00:00"
      }
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/leader/partners" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leader-partners.store

### Summary

Create a partner, second-in-command, or prospective partner record.

### URL

```text
/api/v1/leader/partners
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

- `name`: required, string, max 255
- `role_type`: required, string, one of:
  - `partner`
  - `second_in_command`
  - `prospective_partner`
- `email`: optional, email, max 255
- `notes`: optional, string
- `sort_order`: optional, integer, min 0

Frontend rule:

- Use `role_type`, not `roleType`.
- Use `sort_order`, not `sortOrder`.
- The backend accepts camelCase fallbacks, but snake_case is the API contract.

### Request Body

```json
{
  "name": "Pat Partner",
  "role_type": "partner",
  "email": "pat@example.com",
  "notes": "Equity partner",
  "sort_order": 1
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leader partner created.",
  "data": {
    "partner": {
      "id": 1,
      "leader_id": 14,
      "name": "Pat Partner",
      "role_type": "partner",
      "email": "pat@example.com",
      "notes": "Equity partner",
      "sort_order": 1,
      "created_at": "2026-06-07T10:57:00+00:00",
      "updated_at": "2026-06-07T10:57:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "role_type": [
      "The selected role type is invalid."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/leader/partners" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Pat Partner",
    "role_type": "partner",
    "email": "pat@example.com",
    "notes": "Equity partner",
    "sort_order": 1
  }' | python3 -m json.tool
```

---

## Endpoint: leader-partners.update

### Summary

Update a leader-owned partner record.

### URL

```text
/api/v1/leader/partners/{partner}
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

Path params:

- `partner`: integer, required, partner record ID

Body JSON:

- `name`: optional, string, max 255
- `role_type`: optional, string, one of:
  - `partner`
  - `second_in_command`
  - `prospective_partner`
- `email`: optional, email, max 255
- `notes`: optional, string
- `sort_order`: optional, integer, min 0

### Request Body

```json
{
  "name": "Pat Partner",
  "role_type": "second_in_command",
  "email": "pat@example.com",
  "notes": "Now acting as second-in-command",
  "sort_order": 1
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leader partner updated.",
  "data": {
    "partner": {
      "id": 1,
      "leader_id": 14,
      "name": "Pat Partner",
      "role_type": "second_in_command",
      "email": "pat@example.com",
      "notes": "Now acting as second-in-command",
      "sort_order": 1,
      "created_at": "2026-06-07T10:57:00+00:00",
      "updated_at": "2026-06-07T11:00:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Not found or not owned by this leader, HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": [
      "The email field must be a valid email address."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
PARTNER_ID=1

curl -s -X PATCH "$APP_URL/api/v1/leader/partners/$PARTNER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "role_type": "second_in_command",
    "notes": "Now acting as second-in-command"
  }' | python3 -m json.tool
```

---

## Endpoint: leader-partners.destroy

### Summary

Delete a leader-owned partner record.

### URL

```text
/api/v1/leader/partners/{partner}
```

### Method

```text
DELETE
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: `leader`

### Requirements

Path params:

- `partner`: integer, required, partner record ID

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leader partner deleted."
}
```

### Expected Failure Responses

Not found or not owned by this leader, HTTP status: `404`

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
PARTNER_ID=1

curl -s -X DELETE "$APP_URL/api/v1/leader/partners/$PARTNER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: onboarding.show

### Summary

Get the authenticated leader's onboarding progress. If progress does not exist yet, the backend creates it.

### URL

```text
/api/v1/onboarding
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
  "message": "Onboarding progress retrieved.",
  "data": {
    "onboarding": {
      "id": 10,
      "user_id": 14,
      "status": "not_started",
      "current_step": "core_information",
      "completed_steps": [],
      "last_saved_at": null,
      "completed_at": null,
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T10:51:00+00:00"
    }
  }
}
```

### Onboarding Status Values

```text
not_started
in_progress
complete
```

### Onboarding Step Values

```text
core_information
partners
leadership_assessment
goals
training
```

Phase 2 frontend should mainly use:

```text
core_information
partners
```

Do not build assessment/goals/training screens yet. Those come later.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/onboarding" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: onboarding.update

### Summary

Manually update onboarding progress fields.

Prefer `POST /api/v1/onboarding/complete-step` when the user completes a step from the UI. Use this endpoint only when the frontend needs to restore or explicitly set progress state.

### URL

```text
/api/v1/onboarding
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

- `status`: optional, string, one of:
  - `not_started`
  - `in_progress`
  - `complete`
- `current_step`: optional, string, one of:
  - `core_information`
  - `partners`
  - `leadership_assessment`
  - `goals`
  - `training`
- `completed_steps`: optional, array of valid step strings

Frontend rule:

- Use `current_step`, not `currentStep`.
- Use `completed_steps`, not `completedSteps`.
- The backend accepts camelCase fallbacks, but snake_case is the API contract.

### Request Body

```json
{
  "status": "in_progress",
  "current_step": "partners",
  "completed_steps": [
    "core_information"
  ]
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Onboarding progress updated.",
  "data": {
    "onboarding": {
      "id": 10,
      "user_id": 14,
      "status": "in_progress",
      "current_step": "partners",
      "completed_steps": [
        "core_information"
      ],
      "last_saved_at": "2026-06-07T11:05:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T11:05:00+00:00"
    }
  }
}
```

### Important Backend Behavior

- `completed_steps` are normalized into the official step order.
- If all five steps are completed, backend sets:
  - `status = complete`
  - `current_step = null`
  - `completed_at = timestamp`
- If `status = complete` is sent before all steps are complete, backend changes it back to `in_progress`.

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "current_step": [
      "The selected current step is invalid."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X PATCH "$APP_URL/api/v1/onboarding" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "status": "in_progress",
    "current_step": "partners",
    "completed_steps": ["core_information"]
  }' | python3 -m json.tool
```

---

## Endpoint: onboarding.complete-step

### Summary

Mark one onboarding step complete and let the backend advance progress.

This is the preferred endpoint for Phase 2 step completion.

### URL

```text
/api/v1/onboarding/complete-step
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

- `step`: required, string, one of:
  - `core_information`
  - `partners`
  - `leadership_assessment`
  - `goals`
  - `training`

Phase 2 frontend should only complete:

```text
core_information
partners
```

The later steps should be completed by later phases when those screens exist.

### Request Body

```json
{
  "step": "core_information"
}
```

### Expected Success Response

HTTP status: `200`

After completing `core_information`:

```json
{
  "success": true,
  "message": "Onboarding step completed.",
  "data": {
    "onboarding": {
      "id": 10,
      "user_id": 14,
      "status": "in_progress",
      "current_step": "partners",
      "completed_steps": [
        "core_information"
      ],
      "last_saved_at": "2026-06-07T11:06:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T11:06:00+00:00"
    }
  }
}
```

After completing `partners`:

```json
{
  "success": true,
  "message": "Onboarding step completed.",
  "data": {
    "onboarding": {
      "id": 10,
      "user_id": 14,
      "status": "in_progress",
      "current_step": "leadership_assessment",
      "completed_steps": [
        "core_information",
        "partners"
      ],
      "last_saved_at": "2026-06-07T11:07:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-07T10:51:00+00:00",
      "updated_at": "2026-06-07T11:07:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "step": [
      "The selected step is invalid."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/onboarding/complete-step" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"step":"core_information"}' | python3 -m json.tool
```

---

## Suggested Phase 2 Frontend Flow

### Initial Load

1. Use Phase 1 token.
2. Call `GET /api/v1/me`.
3. Confirm `data.user.role === "leader"`.
4. Call `GET /api/v1/leader/profile`.
5. Call `GET /api/v1/leader/partners`.
6. Call `GET /api/v1/onboarding`.

### Core Information Step

1. User fills business/practice identity.
2. Submit `PATCH /api/v1/leader/profile`.
3. If success, call `POST /api/v1/onboarding/complete-step` with:

```json
{
  "step": "core_information"
}
```

4. Move UI to partners step.

### Partners Step

1. User adds zero or more partner records.
2. Use `POST /api/v1/leader/partners` for each new partner.
3. Use `PATCH /api/v1/leader/partners/{partner}` for edits.
4. Use `DELETE /api/v1/leader/partners/{partner}` for deletion.
5. When user confirms the step, call `POST /api/v1/onboarding/complete-step` with:

```json
{
  "step": "partners"
}
```

6. Phase 2 ends here. Do not build assessment screens yet.

## Full Phase 2 Smoke Test

Use an existing Phase 1 leader token, or register/login first.

```bash
export APP_URL="https://api.2pmsuite.com"
export EMAIL="phase2-$(date +%s)@example.com"
export PASSWORD="Password123!"

# Register a leader and extract token
REGISTER_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"name\": \"Phase 2 Test Leader\",
    \"email\": \"${EMAIL}\",
    \"password\": \"${PASSWORD}\",
    \"password_confirmation\": \"${PASSWORD}\",
    \"role\": \"leader\"
  }")

TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# Get initial onboarding
curl -s -X GET "$APP_URL/api/v1/onboarding" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool

# Update profile
curl -s -X PATCH "$APP_URL/api/v1/leader/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "business_name": "Phase 2 Test Practice",
    "title": "Founder",
    "phone": "+15550100",
    "location": "New York, NY",
    "website": "https://2pmsuite.com"
  }' | python3 -m json.tool

# Complete core information
curl -s -X POST "$APP_URL/api/v1/onboarding/complete-step" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"step":"core_information"}' | python3 -m json.tool

# Create partner and extract ID
PARTNER_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/leader/partners" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Pat Partner",
    "role_type": "partner",
    "email": "pat@example.com",
    "notes": "Equity partner",
    "sort_order": 1
  }')

echo "$PARTNER_RESPONSE" | python3 -m json.tool
PARTNER_ID=$(echo "$PARTNER_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['partner']['id'])")

# Update partner
curl -s -X PATCH "$APP_URL/api/v1/leader/partners/$PARTNER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"notes":"Updated partner notes"}' | python3 -m json.tool

# Complete partners step
curl -s -X POST "$APP_URL/api/v1/onboarding/complete-step" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"step":"partners"}' | python3 -m json.tool

# Final onboarding state should include core_information and partners
curl -s -X GET "$APP_URL/api/v1/onboarding" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

## Phase 2 Acceptance Checklist

- API base URL is `https://api.2pmsuite.com`.
- All Phase 2 calls include bearer token.
- Team member users cannot access Phase 2 endpoints.
- `GET /api/v1/leader/profile` returns a profile object.
- `PATCH /api/v1/leader/profile` saves business/practice identity.
- `GET /api/v1/leader/partners` returns an array.
- Partner records support:
  - `partner`
  - `second_in_command`
  - `prospective_partner`
- Partner create/update/delete works only for the authenticated leader's records.
- `GET /api/v1/onboarding` returns progress.
- Completing `core_information` moves `current_step` to `partners`.
- Completing `partners` moves `current_step` to `leadership_assessment`.
- Phase 2 does not build or call assessment, goals, training, business planning, team management, admin, or mobile endpoints.
