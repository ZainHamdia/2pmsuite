# Phase 8 API Documentation - Coaching Inquiries

## Scope

Phase 8 implements coaching inquiry submission for the main web app.

Build:

- Logged-in leader coaching inquiry form
- Logged-in leader inquiry list
- Public inquiry form if needed on the main site
- Frontend placeholder route for email links:

```text
/coach-inquiries/{id}
```

Use this API base URL:

```text
https://api.2pmsuite.com
```

## Phase 8 Endpoints

```text
GET  /api/v1/coach-inquiries
POST /api/v1/coach-inquiries
POST /api/v1/public/coach-inquiries
```

## Skipped For Current Web App

Do not implement admin panel routes in this phase:

```text
GET   /admin/api/v1/inquiries
GET   /admin/api/v1/inquiries/{inquiry}
POST  /admin/api/v1/inquiries/{inquiry}/replies
PATCH /admin/api/v1/inquiries/{inquiry}
```

Do not implement team-member/mobile inquiry behavior in the current main web app. The authenticated inquiry endpoint can support team members in backend, but team member screens are mobile-app scope, not current web scope.

## Auth Requirements

Public inquiry submission is public:

```text
POST /api/v1/public/coach-inquiries
```

Leader inquiry list/submission is protected:

```text
GET  /api/v1/coach-inquiries
POST /api/v1/coach-inquiries
```

Required protected header:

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

For the current main web app, use authenticated inquiry endpoints only for:

```text
role = leader
```

Team member use is skipped for web.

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
- On `422`, show field errors from `errors`.
- Inquiry alert email failures are logged by backend and do not delete the saved inquiry.

## Product Rules

- Logged-in leaders should not re-enter profile email/name for an inquiry.
- Authenticated leader inquiry uses the current user context:
  - `user_id = leader user id`
  - `leader_id = leader user id`
  - `name = user.name`
  - `email = user.email`
  - `phone = user.phone`
- Public inquiry requires contact info:
  - email or phone is required.
- Inquiry submission does not require admin UI in this phase.
- Public inquiry and logged-in leader inquiry should be visually distinct where needed.
- Backend sends alert emails to all active admins after inquiry creation.
- Backend creates coaching attention flags for authenticated leader inquiries.

## Email Link Route

Backend admin reply emails can link to:

```text
https://2pmsuite.com/coach-inquiries/{id}
```

There is no public detail API endpoint for this route in Phase 8.

Frontend behavior for `/coach-inquiries/{id}`:

- If user is logged in as leader, call `GET /api/v1/coach-inquiries` and find the matching inquiry by `id`.
- If the inquiry is not in the returned list, show a generic not-found/no-access state.
- If user is not logged in, show a generic placeholder such as “Please check your email reply or contact support.” Do not expose inquiry details publicly.

---

## Shared Value Sets

### Inquiry Type

```text
public
leader
team_member
```

Current web app uses:

```text
public
leader
```

Skip `team_member` for current web implementation.

### Inquiry Status

```text
open
in_progress
resolved
archived
```

New inquiries start as:

```text
open
```

---

## Shared Objects

### Coach Inquiry Object

```json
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
```

### Coach Inquiry Reply Object

Only non-internal replies are returned on user-facing inquiry list.

```json
{
  "id": 10,
  "inquiry_id": 42,
  "admin_id": 1,
  "user_id": null,
  "body": "Angie can review this with you next week.",
  "is_internal": false,
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

Frontend rule:

- Do not render internal replies if somehow present.
- The user API already filters replies to `is_internal = false`.

---

# Endpoints

## 1. List My Coach Inquiries

### Endpoint: coach-inquiries.index

#### Summary

Fetch coaching inquiries submitted by the logged-in user.

For current web scope, use this for leader users.

#### URL

```text
/api/v1/coach-inquiries
```

#### Method

```text
GET
```

#### Authentication

Requires leader bearer token for current web app.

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

#### Frontend Notes

- There is no pagination currently.
- Sort order is newest first.
- Use this response for the leader inquiry list and the email-linked `/coach-inquiries/{id}` placeholder when logged in.

#### cURL

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"

curl -s -X GET "$APP_URL/api/v1/coach-inquiries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 2. Submit Logged-In Leader Inquiry

### Endpoint: coach-inquiries.store

#### Summary

Submit a coaching inquiry from the logged-in leader using authenticated user context.

#### URL

```text
/api/v1/coach-inquiries
```

#### Method

```text
POST
```

#### Authentication

Requires leader bearer token for current web app.

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `message` | yes | string | Inquiry message |
| `source_page` | no | string | Max 255; also accepts camelCase `sourcePage` |

Do not send `name`, `email`, `phone`, or `company` for logged-in leader inquiry. Backend uses the authenticated user profile.

#### Request Body

```json
{
  "source_page": "/dashboard/coaching",
  "message": "I need help preparing for my Q3 leadership plan."
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Coach inquiry submitted.",
  "data": {
    "inquiry": {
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
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Validation Failure

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "message": ["The message field is required."]
  }
}
```

#### Side Effects

Backend:

- creates an inquiry with `status = open`
- records activity
- creates a coaching attention flag
- emails all active admins

If admin alert email fails, the inquiry remains saved.

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/coach-inquiries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "source_page": "/dashboard/coaching",
    "message": "I need help preparing for my Q3 leadership plan."
  }' | python3 -m json.tool
```

---

## 3. Submit Public Coach Inquiry

### Endpoint: public.coach-inquiries.store

#### Summary

Submit a public coaching inquiry from the main site without authentication.

#### URL

```text
/api/v1/public/coach-inquiries
```

#### Method

```text
POST
```

#### Authentication

Public endpoint. No token required.

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `name` | yes | string | Max 255 |
| `email` | conditionally | email string | Required if `phone` is missing |
| `phone` | conditionally | string | Max 50; required if `email` is missing |
| `company` | no | string | Max 255 |
| `source_page` | no | string | Max 255; also accepts camelCase `sourcePage` |
| `message` | yes | string | Inquiry message |

At least one contact method is required:

```text
email or phone
```

#### Request Body

```json
{
  "name": "Public Prospect",
  "email": "prospect@example.com",
  "phone": null,
  "company": "Prospect Co",
  "source_page": "/contact",
  "message": "I would like to learn more about coaching."
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Coach inquiry submitted.",
  "data": {
    "inquiry": {
      "id": 43,
      "inquiry_type": "public",
      "user_id": null,
      "leader_id": null,
      "team_member_id": null,
      "name": "Public Prospect",
      "email": "prospect@example.com",
      "phone": null,
      "company": "Prospect Co",
      "source_page": "/contact",
      "message": "I would like to learn more about coaching.",
      "status": "open",
      "read_at": null,
      "resolved_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Validation Failure - No Contact Method

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": ["The email field is required when phone is not present."],
    "phone": ["The phone field is required when email is not present."]
  }
}
```

#### Side Effects

Backend:

- creates an inquiry with `status = open`
- records system activity
- emails all active admins

If admin alert email fails, the inquiry remains saved.

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/public/coach-inquiries" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Public Prospect",
    "email": "prospect@example.com",
    "company": "Prospect Co",
    "source_page": "/contact",
    "message": "I would like to learn more about coaching."
  }' | python3 -m json.tool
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

## Validation Error

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "field": ["Validation message."]
  }
}
```

---

# Recommended Frontend Wiring

## Logged-In Leader Inquiry Form

Use:

```text
POST /api/v1/coach-inquiries
```

Fields:

- message
- optional source_page

Do not ask the logged-in leader to re-enter their name/email unless the product explicitly wants a display-only confirmation.

## Leader Inquiry List

Use:

```text
GET /api/v1/coach-inquiries
```

Show:

- message
- status
- created_at
- public admin replies if present

Do not include admin controls.

## Public Inquiry Form

Use:

```text
POST /api/v1/public/coach-inquiries
```

Fields:

- name
- email or phone
- company optional
- message
- source_page optional

## Email-Linked Placeholder

Route:

```text
/coach-inquiries/{id}
```

Implementation:

- If logged in, call `GET /api/v1/coach-inquiries` and find `id`.
- If found, display inquiry and non-internal replies.
- If not found, show no-access/not-found.
- If not logged in, show a generic placeholder. Do not call a public detail API because none exists in Phase 8.

---

# Phase 8 Smoke Test Sequence

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"
```

## 1. Submit Public Inquiry

```bash
curl -s -X POST "$APP_URL/api/v1/public/coach-inquiries" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Public Prospect",
    "email": "prospect@example.com",
    "company": "Prospect Co",
    "source_page": "/contact",
    "message": "I would like to learn more about coaching."
  }' | python3 -m json.tool
```

Expected:

- `success = true`
- `message = Coach inquiry submitted.`
- `data.inquiry.inquiry_type = public`
- `data.inquiry.status = open`

## 2. Public Inquiry Without Contact Should Fail

```bash
curl -s -X POST "$APP_URL/api/v1/public/coach-inquiries" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "No Contact",
    "message": "Please contact me."
  }' | python3 -m json.tool
```

Expected:

- `success = false`
- HTTP `422`
- errors mention missing email/phone.

## 3. Submit Logged-In Leader Inquiry

```bash
curl -s -X POST "$APP_URL/api/v1/coach-inquiries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "source_page": "/dashboard/coaching",
    "message": "I need help preparing for my Q3 leadership plan."
  }' | python3 -m json.tool
```

Expected:

- `success = true`
- `data.inquiry.inquiry_type = leader`
- `data.inquiry.user_id` is the logged-in user ID.
- `data.inquiry.leader_id` is the logged-in user ID.
- `data.inquiry.email` is the logged-in user's email.

## 4. Fetch Logged-In Leader Inquiry List

```bash
curl -s -X GET "$APP_URL/api/v1/coach-inquiries" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- inquiries are newest first.
- only inquiries owned by the logged-in user appear.
- public admin replies can appear in `replies`.
- internal admin replies should not appear.

---

# Concept Acceptance Checklist

Use this after technical API testing.

## Logged-In Leader Inquiry

Pass criteria:

- Leader can submit inquiry while logged in.
- Leader does not need to re-enter email/name.
- Created inquiry has `inquiry_type = leader`.
- Created inquiry has `leader_id` and `user_id` matching the current user.
- Created inquiry status is `open`.

Fail criteria:

- Logged-in leader form creates a public inquiry.
- Logged-in leader must manually enter account email for backend to save context.

## Public Inquiry

Pass criteria:

- Public user can submit inquiry without auth.
- Public inquiry requires name, message, and email or phone.
- Created inquiry has `inquiry_type = public`.
- Created inquiry status is `open`.

Fail criteria:

- Public inquiry accepts no contact method.
- Public inquiry requires a login.

## Admin Scope Boundary

Pass criteria:

- Inquiry submission works without building admin panel.
- Admin routes are not wired in the main web app.
- Admin alert email failures do not delete saved inquiries.

Fail criteria:

- Phase 8 blocks waiting for admin inquiry UI.
- Public/leader forms try to call `/admin/api/v1/...`.

## Email Link Placeholder

Pass criteria:

- `/coach-inquiries/{id}` route exists on frontend.
- Logged-in user can view their own inquiry by fetching list and matching ID.
- Unauthenticated/public users do not receive private inquiry details from a public API.

Fail criteria:

- Frontend expects `GET /api/v1/coach-inquiries/{id}` to exist.
- Frontend exposes public inquiry detail without authentication.

