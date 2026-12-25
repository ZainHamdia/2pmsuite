# Phase 6 API Documentation - Team Management

## Scope

Phase 6 implements the leader-facing team management area:

- Team overview
- Team member list
- Team member create/edit/archive
- Team member invite email trigger
- Private leader/admin-only team member category assignment
- Leader-assigned member goals
- Team-wide goals
- Team strengths and gaps
- Culture/cadence setup
- Team org chart
- Team summary generation

Use this API base URL:

```text
https://api.2pmsuite.com
```

Phase 6 assumes Phase 1 auth is complete and a leader bearer token is available.

## Phase 6 Endpoints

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
GET    /api/v1/team/org-chart
PATCH  /api/v1/team/org-chart
GET    /api/v1/team/summary
POST   /api/v1/team/summary/generate
```

## Auth Requirements

All Phase 6 endpoints are protected.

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

All Phase 6 endpoints are leader-only.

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
- On `404`, show a missing record or stale-page state.
- On `422`, show field errors from `errors`.
- On `500 Team member invite email could not be sent.`, keep the member saved but show a retryable invite-email error.
- On `502 AI generation failed.`, show a retryable AI error and do not replace the current team summary.

## Product Rules

- Phase 6 is leader-facing team management, not the team-member portal.
- Team member category labels are private to leader/admin.
- Leader can see team member category labels in Phase 6.
- Future team-member portal screens must not show:
  - `category_id`
  - `category.key`
  - `category.label`
  - leader-only category descriptions
- Team members are archived, not hard-deleted, by the public leader API.
- Team-wide goals are separate from individual team member goals.
- Team strengths/gaps are collective team attributes, not member-private profile fields.
- Culture/cadence must support weak/no-process states such as weak culture, no recurring meetings, and no formal reviews.
- Team summary generation must use collective inputs: members, private category counts, team goals, strengths, gaps, and culture/cadence.
- Team summary generated content is traceable through `generated_by_ai_job_id`.

## PATCH Preservation Caution

For Phase 6 PATCH endpoints, send the current value for nullable fields you want to preserve.

Important examples:

- `PATCH /team/members/{member}`: include current `category_key` or `category_id` if the category should remain assigned.
- `PATCH /team/members/{member}/goals/{goal}`: include current `due_date` if the due date should remain set.
- `PATCH /team/goals/{goal}`: include current `due_date` if the due date should remain set.
- `PATCH /team/culture`: include current option keys or IDs if selected options should remain set.

Use `null` only when the user intentionally clears a nullable value.

---

## Shared Value Sets

### Team Member Status

```text
active
invited
archived
```

Default when creating a team member:

```text
active
```

### Team Member Invite Status

```text
pending
accepted
expired
revoked
```

### Goal Status

```text
not_started
in_progress
complete
paused
archived
```

Default when creating a team-wide or member goal:

```text
not_started
```

There is no public DELETE endpoint for goals. Use:

```json
{ "status": "archived" }
```

### Team Attribute Type

```text
strength
gap
```

### Team Attribute Source

```text
leader
ai
admin
```

Default when creating a team attribute from the leader UI:

```text
leader
```

### Seeded Private Team Member Category Keys

```text
new_to_role
keep_in_existing_role
grow_in_existing_role
transition_to_new_role
```

These are prototype lookup values and may be edited by Angie/admin later. Render category options from API responses, not hardcoded labels.

### Seeded Culture Option Keys

```text
results_driven
collaborative
developing
weak_rebuilding
unclear_reactive
```

### Seeded Meeting Cadence Option Keys

```text
no_recurring_meetings
ad_hoc_only
weekly
biweekly
monthly
other
```

### Seeded Review Cadence Option Keys

```text
no_formal_reviews
informal_reviews
only_when_there_is_a_problem
quarterly
annual
other
```

---

## Shared Objects

### Team Member Category Object

```json
{
  "id": 1,
  "key": "grow_in_existing_role",
  "label": "Grow in Existing Role",
  "description": "Leader-only label for a team member ready to deepen capability in the current role.",
  "is_active": true,
  "content_status": "prototype",
  "source": "project_notes",
  "requires_client_approval": true,
  "approved_at": null,
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Team Member Object

```json
{
  "id": 12,
  "leader_id": 14,
  "user_id": null,
  "name": "David Kim",
  "email": "david@example.com",
  "title": "Operations Manager",
  "category_id": 3,
  "category": {
    "id": 3,
    "key": "grow_in_existing_role",
    "label": "Grow in Existing Role",
    "description": "Leader-only label for a team member ready to deepen capability in the current role.",
    "is_active": true,
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null,
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "status": "active",
  "archived_at": null,
  "assigned_goals": [],
  "invites": [],
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Invite Object

```json
{
  "id": 9,
  "leader_id": 14,
  "team_member_id": 12,
  "email": "david@example.com",
  "status": "pending",
  "expires_at": "2026-06-15T10:00:00+00:00",
  "accepted_at": null,
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Leader-Assigned Member Goal Object

```json
{
  "id": 21,
  "leader_id": 14,
  "team_member_id": 12,
  "title": "Lead weekly operations review",
  "description": "Own the weekly agenda and follow-up actions.",
  "status": "not_started",
  "due_date": "2026-09-30",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Team-Wide Goal Object

```json
{
  "id": 7,
  "leader_id": 14,
  "title": "Improve team meeting discipline",
  "description": "Move the team to a consistent weekly cadence with written outcomes.",
  "status": "not_started",
  "due_date": "2026-09-30",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Team Attribute Object

```json
{
  "id": 5,
  "leader_id": 14,
  "type": "strength",
  "label": "Strong client follow-through",
  "description": "Team members reliably close the loop with clients.",
  "source": "leader",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Lookup Option Object

Used by culture, meeting cadence, and review cadence options.

```json
{
  "id": 4,
  "key": "weak_rebuilding",
  "label": "Weak / rebuilding culture",
  "description": "The team needs trust, communication, role clarity, or accountability repair.",
  "is_active": true,
  "content_status": "prototype",
  "source": "project_notes",
  "requires_client_approval": true,
  "approved_at": null,
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Team Culture Assessment Object

```json
{
  "id": 3,
  "leader_id": 14,
  "culture_option_id": 4,
  "culture_option": {
    "id": 4,
    "key": "weak_rebuilding",
    "label": "Weak / rebuilding culture",
    "description": "The team needs trust, communication, role clarity, or accountability repair.",
    "is_active": true,
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null,
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "meeting_cadence_option_id": 1,
  "meeting_cadence_option": {
    "id": 1,
    "key": "no_recurring_meetings",
    "label": "No recurring team meetings",
    "description": "The team does not currently have a formal recurring meeting rhythm.",
    "is_active": true,
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null,
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "review_cadence_option_id": 1,
  "review_cadence_option": {
    "id": 1,
    "key": "no_formal_reviews",
    "label": "No formal performance reviews",
    "description": "The team does not currently have a formal review rhythm.",
    "is_active": true,
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null,
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "culture_descriptor": null,
  "meeting_cadence": null,
  "review_cadence": null,
  "notes": "Trust is low and the meeting rhythm needs to be rebuilt.",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Org Chart Node Object

```json
{
  "id": 33,
  "leader_id": 14,
  "team_member_id": 12,
  "parent_id": null,
  "label": "Operations",
  "role_title": "Operations Manager",
  "sort_order": 0,
  "team_member": {
    "id": 12,
    "leader_id": 14,
    "user_id": null,
    "name": "David Kim",
    "email": "david@example.com",
    "title": "Operations Manager",
    "category_id": 3,
    "category": {
      "id": 3,
      "key": "grow_in_existing_role",
      "label": "Grow in Existing Role",
      "description": "Leader-only label for a team member ready to deepen capability in the current role.",
      "is_active": true,
      "content_status": "prototype",
      "source": "project_notes",
      "requires_client_approval": true,
      "approved_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "status": "active",
    "archived_at": null,
    "assigned_goals": [],
    "invites": [],
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Team Summary Object

```json
{
  "id": 4,
  "leader_id": 14,
  "summary": "Team summary: 3 team members currently tracked. Strengths: strong client follow-through. Coaching gaps: unclear meeting rhythm. 1 open team goal needs follow-through. Operating rhythm: Weak / rebuilding culture / No recurring team meetings / No formal performance reviews.",
  "input_snapshot": {
    "trigger": "generate_team_summary",
    "team_member_count": 3,
    "category_counts": {
      "grow_in_existing_role": 1,
      "uncategorized": 2
    },
    "team_goals": [
      {
        "title": "Improve team meeting discipline",
        "status": "not_started",
        "due_date": "2026-09-30"
      }
    ],
    "attributes": [
      {
        "type": "strength",
        "label": "Strong client follow-through",
        "source": "leader"
      }
    ],
    "culture": {
      "culture_option": "weak_rebuilding",
      "meeting_cadence_option": "no_recurring_meetings",
      "review_cadence_option": "no_formal_reviews"
    }
  },
  "generated_by_ai_job_id": 18,
  "generated_at": "2026-06-08T10:00:00+00:00",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

---

# Endpoints

## 1. Get Team Overview

### Endpoint: team.show

#### Summary

Fetch the leader's full team management overview in one call.

#### URL

```text
/api/v1/team
```

#### Method

```text
GET
```

#### Authentication

Requires leader bearer token.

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

#### Frontend Notes

- Use this as the initial page bootstrap request.
- `categories` are the leader/admin-private member category options.
- `culture` and `summary` can be `null`.
- `members` include assigned member goals and invite history.

#### cURL

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"

curl -s -X GET "$APP_URL/api/v1/team" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 2. Create Team Member

### Endpoint: team.members.store

#### Summary

Create a leader-owned team member record.

#### URL

```text
/api/v1/team/members
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `name` | yes | string | Max 255 |
| `email` | no | email string | Required before sending invite |
| `title` | no | string | Max 255 |
| `category_key` | no | string | Preferred frontend field; must exist in team member categories |
| `category_id` | no | integer | Alternative to `category_key` |
| `status` | no | string | `active`, `invited`, `archived`; defaults to `active` |

Use either `category_key` or `category_id`. Prefer `category_key` because lookup IDs may vary between environments.

#### Request Body

```json
{
  "name": "David Kim",
  "email": "david@example.com",
  "title": "Operations Manager",
  "category_key": "grow_in_existing_role"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Team member created.",
  "data": {
    "member": {
      "id": 12,
      "leader_id": 14,
      "user_id": null,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "category_id": 3,
      "category": {
        "id": 3,
        "key": "grow_in_existing_role",
        "label": "Grow in Existing Role",
        "description": "Leader-only label for a team member ready to deepen capability in the current role.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "status": "active",
      "archived_at": null,
      "assigned_goals": [],
      "invites": [],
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
    "name": ["The name field is required."]
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/members" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "David Kim",
    "email": "david@example.com",
    "title": "Operations Manager",
    "category_key": "grow_in_existing_role"
  }' | python3 -m json.tool
```

---

## 3. Get Team Member

### Endpoint: team.members.show

#### Summary

Fetch one leader-owned team member record.

#### URL

```text
/api/v1/team/members/{member}
```

#### Method

```text
GET
```

#### Path Params

| Param | Type | Notes |
| --- | --- | --- |
| `member` | integer | Team member ID owned by the current leader |

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team member retrieved.",
  "data": {
    "member": {
      "id": 12,
      "leader_id": 14,
      "user_id": null,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "category_id": 3,
      "category": {
        "id": 3,
        "key": "grow_in_existing_role",
        "label": "Grow in Existing Role",
        "description": "Leader-only label for a team member ready to deepen capability in the current role.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "status": "active",
      "archived_at": null,
      "assigned_goals": [],
      "invites": [],
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Not Found

HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

---

## 4. Update Team Member

### Endpoint: team.members.update

#### Summary

Update a leader-owned team member record.

#### URL

```text
/api/v1/team/members/{member}
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `name` | sometimes | string | Required only if sent; max 255 |
| `email` | no | email string or null | Required before sending invite |
| `title` | no | string or null | Max 255 |
| `category_key` | no | string or null | Include current key to preserve category; send null to clear |
| `category_id` | no | integer or null | Alternative to `category_key` |
| `status` | no | string | `active`, `invited`, `archived` |

#### Request Body

```json
{
  "name": "David Kim",
  "email": "david@example.com",
  "title": "Senior Operations Manager",
  "category_key": "transition_to_new_role",
  "status": "active"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team member updated.",
  "data": {
    "member": {
      "id": 12,
      "leader_id": 14,
      "user_id": null,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Senior Operations Manager",
      "category_id": 4,
      "category": {
        "id": 4,
        "key": "transition_to_new_role",
        "label": "Transition to New Role",
        "description": "Leader-only label for a team member who may move toward a different role.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "status": "active",
      "archived_at": null,
      "assigned_goals": [],
      "invites": [],
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
MEMBER_ID=12

curl -s -X PATCH "$APP_URL/api/v1/team/members/$MEMBER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "David Kim",
    "email": "david@example.com",
    "title": "Senior Operations Manager",
    "category_key": "transition_to_new_role",
    "status": "active"
  }' | python3 -m json.tool
```

---

## 5. Archive Team Member

### Endpoint: team.members.destroy

#### Summary

Archive a team member. This does not hard-delete the member.

#### URL

```text
/api/v1/team/members/{member}
```

#### Method

```text
DELETE
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team member archived.",
  "data": {
    "member": {
      "id": 12,
      "leader_id": 14,
      "user_id": null,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Senior Operations Manager",
      "category_id": 4,
      "category": {
        "id": 4,
        "key": "transition_to_new_role",
        "label": "Transition to New Role",
        "description": "Leader-only label for a team member who may move toward a different role.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "status": "archived",
      "archived_at": "2026-06-08T10:00:00+00:00",
      "assigned_goals": [],
      "invites": [],
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X DELETE "$APP_URL/api/v1/team/members/$MEMBER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 6. Invite Team Member

### Endpoint: team.members.invite

#### Summary

Create a 7-day invite token and send an invite email to the team member.

#### URL

```text
/api/v1/team/members/{member}/invite
```

#### Method

```text
POST
```

#### Requirements

- Team member must belong to current leader.
- Team member must have an email.
- Backend sends the email.
- Previous pending invites for the same member are revoked.
- Member status changes to `invited` on success.
- Invite link format sent by email:

```text
https://2pmsuite.com/register?invite_token={token}&email={email}
```

#### Request Body

No body required.

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Team member invite created.",
  "data": {
    "invite": {
      "id": 9,
      "leader_id": 14,
      "team_member_id": 12,
      "email": "david@example.com",
      "status": "pending",
      "expires_at": "2026-06-15T10:00:00+00:00",
      "accepted_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "invite_token": "plain-token-returned-for-testing",
    "member": {
      "id": 12,
      "leader_id": 14,
      "user_id": null,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "category_id": 3,
      "category": {
        "id": 3,
        "key": "grow_in_existing_role",
        "label": "Grow in Existing Role",
        "description": "Leader-only label for a team member ready to deepen capability in the current role.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "status": "invited",
      "archived_at": null,
      "assigned_goals": [],
      "invites": [
        {
          "id": 9,
          "leader_id": 14,
          "team_member_id": 12,
          "email": "david@example.com",
          "status": "pending",
          "expires_at": "2026-06-15T10:00:00+00:00",
          "accepted_at": null,
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        }
      ],
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Validation Failure - Missing Email

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": ["A team member email is required before sending an invite."]
  }
}
```

#### Email Failure

HTTP status: `500`

```json
{
  "success": false,
  "message": "Team member invite email could not be sent."
}
```

Frontend rule:

- If email fails, backend revokes the created invite and restores the previous member status.
- Keep the team member record visible.
- Show a retry button.
- The UI normally does not need to show `invite_token`; backend returns it for technical testing.

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/members/$MEMBER_ID/invite" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 7. Create Leader-Assigned Member Goal

### Endpoint: team.members.goals.store

#### Summary

Create a leader-assigned goal for a specific team member.

#### URL

```text
/api/v1/team/members/{member}/goals
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | yes | string | Max 255 |
| `description` | no | string or null | Goal details |
| `status` | no | string | Defaults to `not_started` |
| `due_date` | no | date or null | Also accepts camelCase `dueDate` |

#### Request Body

```json
{
  "title": "Lead weekly operations review",
  "description": "Own the weekly agenda and follow-up actions.",
  "status": "not_started",
  "due_date": "2026-09-30"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leader-assigned member goal created.",
  "data": {
    "goal": {
      "id": 21,
      "leader_id": 14,
      "team_member_id": 12,
      "title": "Lead weekly operations review",
      "description": "Own the weekly agenda and follow-up actions.",
      "status": "not_started",
      "due_date": "2026-09-30",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/members/$MEMBER_ID/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Lead weekly operations review",
    "description": "Own the weekly agenda and follow-up actions.",
    "status": "not_started",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

---

## 8. Update Leader-Assigned Member Goal

### Endpoint: team.members.goals.update

#### Summary

Update a leader-assigned goal for a specific team member.

#### URL

```text
/api/v1/team/members/{member}/goals/{goal}
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | sometimes | string | Required only if sent; max 255 |
| `description` | no | string or null | Goal details |
| `status` | no | string | `not_started`, `in_progress`, `complete`, `paused`, `archived` |
| `due_date` | no | date or null | Include current value to preserve; send null to clear |

#### Request Body

```json
{
  "title": "Lead weekly operations review",
  "description": "Own the weekly agenda and follow-up actions.",
  "status": "in_progress",
  "due_date": "2026-09-30"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leader-assigned member goal updated.",
  "data": {
    "goal": {
      "id": 21,
      "leader_id": 14,
      "team_member_id": 12,
      "title": "Lead weekly operations review",
      "description": "Own the weekly agenda and follow-up actions.",
      "status": "in_progress",
      "due_date": "2026-09-30",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
MEMBER_GOAL_ID=21

curl -s -X PATCH "$APP_URL/api/v1/team/members/$MEMBER_ID/goals/$MEMBER_GOAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Lead weekly operations review",
    "description": "Own the weekly agenda and follow-up actions.",
    "status": "in_progress",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

---

## 9. List Team-Wide Goals

### Endpoint: team.goals.index

#### Summary

List collective leader-owned team goals.

#### URL

```text
/api/v1/team/goals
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
  "message": "Team goals retrieved.",
  "data": {
    "goals": [
      {
        "id": 7,
        "leader_id": 14,
        "title": "Improve team meeting discipline",
        "description": "Move the team to a consistent weekly cadence with written outcomes.",
        "status": "not_started",
        "due_date": "2026-09-30",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/team/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 10. Create Team-Wide Goal

### Endpoint: team.goals.store

#### Summary

Create a collective team goal.

#### URL

```text
/api/v1/team/goals
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | yes | string | Max 255 |
| `description` | no | string or null | Goal details |
| `status` | no | string | Defaults to `not_started` |
| `due_date` | no | date or null | Also accepts camelCase `dueDate` |

#### Request Body

```json
{
  "title": "Improve team meeting discipline",
  "description": "Move the team to a consistent weekly cadence with written outcomes.",
  "status": "not_started",
  "due_date": "2026-09-30"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Team goal created.",
  "data": {
    "goal": {
      "id": 7,
      "leader_id": 14,
      "title": "Improve team meeting discipline",
      "description": "Move the team to a consistent weekly cadence with written outcomes.",
      "status": "not_started",
      "due_date": "2026-09-30",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Improve team meeting discipline",
    "description": "Move the team to a consistent weekly cadence with written outcomes.",
    "status": "not_started",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

---

## 11. Update Team-Wide Goal

### Endpoint: team.goals.update

#### Summary

Update a collective team goal.

#### URL

```text
/api/v1/team/goals/{goal}
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `title` | sometimes | string | Required only if sent; max 255 |
| `description` | no | string or null | Goal details |
| `status` | no | string | `not_started`, `in_progress`, `complete`, `paused`, `archived` |
| `due_date` | no | date or null | Include current value to preserve; send null to clear |

#### Request Body

```json
{
  "title": "Improve team meeting discipline",
  "description": "Move the team to a consistent weekly cadence with written outcomes.",
  "status": "in_progress",
  "due_date": "2026-09-30"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team goal updated.",
  "data": {
    "goal": {
      "id": 7,
      "leader_id": 14,
      "title": "Improve team meeting discipline",
      "description": "Move the team to a consistent weekly cadence with written outcomes.",
      "status": "in_progress",
      "due_date": "2026-09-30",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
TEAM_GOAL_ID=7

curl -s -X PATCH "$APP_URL/api/v1/team/goals/$TEAM_GOAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Improve team meeting discipline",
    "description": "Move the team to a consistent weekly cadence with written outcomes.",
    "status": "in_progress",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

---

## 12. List Team Attributes

### Endpoint: team.attributes.index

#### Summary

List team strengths and gaps.

#### URL

```text
/api/v1/team/attributes
```

#### Method

```text
GET
```

#### Query Params

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `type` | no | string | Filter by `strength` or `gap` |

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team attributes retrieved.",
  "data": {
    "attributes": [
      {
        "id": 5,
        "leader_id": 14,
        "type": "strength",
        "label": "Strong client follow-through",
        "description": "Team members reliably close the loop with clients.",
        "source": "leader",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/team/attributes?type=strength" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 13. Create Team Attribute

### Endpoint: team.attributes.store

#### Summary

Create a collective team strength or gap.

#### URL

```text
/api/v1/team/attributes
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `type` | yes | string | `strength` or `gap` |
| `label` | yes | string | Max 255 |
| `description` | no | string or null | Optional detail |
| `source` | no | string | Defaults to `leader`; allowed `leader`, `ai`, `admin` |

For the leader UI, normally send `type`, `label`, and optional `description`. Let backend default `source` to `leader`.

#### Request Body

```json
{
  "type": "strength",
  "label": "Strong client follow-through",
  "description": "Team members reliably close the loop with clients."
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Team attribute created.",
  "data": {
    "attribute": {
      "id": 5,
      "leader_id": 14,
      "type": "strength",
      "label": "Strong client follow-through",
      "description": "Team members reliably close the loop with clients.",
      "source": "leader",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/attributes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "type": "strength",
    "label": "Strong client follow-through",
    "description": "Team members reliably close the loop with clients."
  }' | python3 -m json.tool
```

---

## 14. Delete Team Attribute

### Endpoint: team.attributes.destroy

#### Summary

Delete a team strength or gap.

#### URL

```text
/api/v1/team/attributes/{attribute}
```

#### Method

```text
DELETE
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team attribute deleted.",
  "data": null
}
```

#### cURL

```bash
ATTRIBUTE_ID=5

curl -s -X DELETE "$APP_URL/api/v1/team/attributes/$ATTRIBUTE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 15. Get Team Culture

### Endpoint: team.culture.show

#### Summary

Fetch the current culture/cadence assessment plus editable lookup options.

#### URL

```text
/api/v1/team/culture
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
  "message": "Team culture retrieved.",
  "data": {
    "assessment": null,
    "options": {
      "culture": [
        {
          "id": 4,
          "key": "weak_rebuilding",
          "label": "Weak / rebuilding culture",
          "description": "The team needs trust, communication, role clarity, or accountability repair.",
          "is_active": true,
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null,
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        }
      ],
      "meeting_cadence": [
        {
          "id": 1,
          "key": "no_recurring_meetings",
          "label": "No recurring team meetings",
          "description": "The team does not currently have a formal recurring meeting rhythm.",
          "is_active": true,
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null,
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        }
      ],
      "review_cadence": [
        {
          "id": 1,
          "key": "no_formal_reviews",
          "label": "No formal performance reviews",
          "description": "The team does not currently have a formal review rhythm.",
          "is_active": true,
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null,
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        }
      ]
    }
  }
}
```

#### Frontend Notes

- `assessment` can be `null`.
- Render options from `options`.
- Weak/no-process options are valid and should not be hidden.

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/team/culture" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 16. Update Team Culture

### Endpoint: team.culture.update

#### Summary

Create or update the leader's team culture/cadence assessment.

#### URL

```text
/api/v1/team/culture
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `culture_option_key` | no | string or null | Preferred; must exist in culture options |
| `culture_option_id` | no | integer or null | Alternative to key |
| `meeting_cadence_option_key` | no | string or null | Preferred; must exist in meeting cadence options |
| `meeting_cadence_option_id` | no | integer or null | Alternative to key |
| `review_cadence_option_key` | no | string or null | Preferred; must exist in review cadence options |
| `review_cadence_option_id` | no | integer or null | Alternative to key |
| `culture_descriptor` | no | string or null | Free-text fallback/custom culture |
| `meeting_cadence` | no | string or null | Free-text fallback/custom cadence |
| `review_cadence` | no | string or null | Free-text fallback/custom review cadence |
| `notes` | no | string or null | Leader notes |

Prefer option keys over option IDs.

#### Request Body

```json
{
  "culture_option_key": "weak_rebuilding",
  "meeting_cadence_option_key": "no_recurring_meetings",
  "review_cadence_option_key": "no_formal_reviews",
  "culture_descriptor": null,
  "meeting_cadence": null,
  "review_cadence": null,
  "notes": "Trust is low and the meeting rhythm needs to be rebuilt."
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team culture updated.",
  "data": {
    "assessment": {
      "id": 3,
      "leader_id": 14,
      "culture_option_id": 4,
      "culture_option": {
        "id": 4,
        "key": "weak_rebuilding",
        "label": "Weak / rebuilding culture",
        "description": "The team needs trust, communication, role clarity, or accountability repair.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "meeting_cadence_option_id": 1,
      "meeting_cadence_option": {
        "id": 1,
        "key": "no_recurring_meetings",
        "label": "No recurring team meetings",
        "description": "The team does not currently have a formal recurring meeting rhythm.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "review_cadence_option_id": 1,
      "review_cadence_option": {
        "id": 1,
        "key": "no_formal_reviews",
        "label": "No formal performance reviews",
        "description": "The team does not currently have a formal review rhythm.",
        "is_active": true,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "culture_descriptor": null,
      "meeting_cadence": null,
      "review_cadence": null,
      "notes": "Trust is low and the meeting rhythm needs to be rebuilt.",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "options": {
      "culture": [],
      "meeting_cadence": [],
      "review_cadence": []
    }
  }
}
```

#### cURL

```bash
curl -s -X PATCH "$APP_URL/api/v1/team/culture" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "culture_option_key": "weak_rebuilding",
    "meeting_cadence_option_key": "no_recurring_meetings",
    "review_cadence_option_key": "no_formal_reviews",
    "notes": "Trust is low and the meeting rhythm needs to be rebuilt."
  }' | python3 -m json.tool
```

---

## 17. Get Team Org Chart

### Endpoint: team.org-chart.show

#### Summary

Fetch the leader's org chart nodes.

#### URL

```text
/api/v1/team/org-chart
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
  "message": "Team org chart retrieved.",
  "data": {
    "nodes": []
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/team/org-chart" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 18. Update Team Org Chart

### Endpoint: team.org-chart.update

#### Summary

Replace the leader's org chart with a new set of nodes.

#### URL

```text
/api/v1/team/org-chart
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `nodes` | yes | array | Full replacement payload |
| `nodes.*.client_id` | no | string | Temporary frontend ID used to link parents in this request |
| `nodes.*.team_member_id` | no | integer or null | Must belong to current leader |
| `nodes.*.parent_client_id` | no | string or null | Must reference another `client_id` in same payload |
| `nodes.*.label` | no | string or null | Display label |
| `nodes.*.role_title` | no | string or null | Role title |
| `nodes.*.sort_order` | no | integer | Sort/order value |

#### Request Body

```json
{
  "nodes": [
    {
      "client_id": "root",
      "team_member_id": 12,
      "parent_client_id": null,
      "label": "Operations",
      "role_title": "Operations Manager",
      "sort_order": 0
    },
    {
      "client_id": "ops-assistant",
      "team_member_id": null,
      "parent_client_id": "root",
      "label": "Operations Support",
      "role_title": "Coordinator",
      "sort_order": 1
    }
  ]
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Team org chart updated.",
  "data": {
    "nodes": [
      {
        "id": 33,
        "leader_id": 14,
        "team_member_id": 12,
        "parent_id": null,
        "label": "Operations",
        "role_title": "Operations Manager",
        "sort_order": 0,
        "team_member": {
          "id": 12,
          "leader_id": 14,
          "user_id": null,
          "name": "David Kim",
          "email": "david@example.com",
          "title": "Operations Manager",
          "category_id": 3,
          "category": {
            "id": 3,
            "key": "grow_in_existing_role",
            "label": "Grow in Existing Role",
            "description": "Leader-only label for a team member ready to deepen capability in the current role.",
            "is_active": true,
            "content_status": "prototype",
            "source": "project_notes",
            "requires_client_approval": true,
            "approved_at": null,
            "created_at": "2026-06-08T10:00:00+00:00",
            "updated_at": "2026-06-08T10:00:00+00:00"
          },
          "status": "active",
          "archived_at": null,
          "assigned_goals": [],
          "invites": [],
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        },
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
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
    "nodes": ["Each parent_client_id must reference another node in the same payload."]
  }
}
```

Or:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "nodes": ["All org chart team_member_id values must belong to this leader."]
  }
}
```

#### Frontend Notes

- PATCH is full replacement. Send all nodes every time.
- `client_id` and `parent_client_id` are request-only helper IDs.
- Backend returns real persisted IDs and real `parent_id` values.

#### cURL

```bash
curl -s -X PATCH "$APP_URL/api/v1/team/org-chart" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "nodes": [
      {
        "client_id": "root",
        "team_member_id": 12,
        "parent_client_id": null,
        "label": "Operations",
        "role_title": "Operations Manager",
        "sort_order": 0
      }
    ]
  }' | python3 -m json.tool
```

---

## 19. Get Team Summary

### Endpoint: team.summary.show

#### Summary

Fetch the latest generated team summary.

#### URL

```text
/api/v1/team/summary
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
  "message": "Team summary retrieved.",
  "data": {
    "summary": null
  }
}
```

If generated:

```json
{
  "success": true,
  "message": "Team summary retrieved.",
  "data": {
    "summary": {
      "id": 4,
      "leader_id": 14,
      "summary": "Team summary: 3 team members currently tracked. Strengths: strong client follow-through. Coaching gaps: unclear meeting rhythm. 1 open team goal needs follow-through. Operating rhythm: Weak / rebuilding culture / No recurring team meetings / No formal performance reviews.",
      "input_snapshot": {
        "trigger": "generate_team_summary",
        "team_member_count": 3,
        "category_counts": {
          "grow_in_existing_role": 1,
          "uncategorized": 2
        },
        "team_goals": [],
        "attributes": [],
        "culture": null
      },
      "generated_by_ai_job_id": 18,
      "generated_at": "2026-06-08T10:00:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/team/summary" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 20. Generate Team Summary

### Endpoint: team.summary.generate

#### Summary

Generate a coaching-oriented summary from the leader's current team data.

#### URL

```text
/api/v1/team/summary/generate
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `summary` | no | string | Prototype/manual override only when OpenAI is not enabled |

Production frontend should normally send an empty body:

```json
{}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Team summary generated.",
  "data": {
    "summary": {
      "id": 4,
      "leader_id": 14,
      "summary": "Team summary: 3 team members currently tracked. Strengths: strong client follow-through. Coaching gaps: unclear meeting rhythm. 1 open team goal needs follow-through. Operating rhythm: Weak / rebuilding culture / No recurring team meetings / No formal performance reviews.",
      "input_snapshot": {
        "trigger": "generate_team_summary",
        "team_member_count": 3,
        "category_counts": {
          "grow_in_existing_role": 1,
          "uncategorized": 2
        },
        "team_goals": [
          {
            "title": "Improve team meeting discipline",
            "status": "not_started",
            "due_date": "2026-09-30"
          }
        ],
        "attributes": [
          {
            "type": "strength",
            "label": "Strong client follow-through",
            "source": "leader"
          },
          {
            "type": "gap",
            "label": "Unclear meeting rhythm",
            "source": "leader"
          }
        ],
        "culture": {
          "culture_option": "weak_rebuilding",
          "meeting_cadence_option": "no_recurring_meetings",
          "review_cadence_option": "no_formal_reviews"
        }
      },
      "generated_by_ai_job_id": 18,
      "generated_at": "2026-06-08T10:00:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### AI Failure

HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["OpenAI response key [summary] must be a string."]
  }
}
```

Frontend rule:

- Treat `502` as retryable.
- Do not replace the current displayed summary on failure.
- Keep the generate button available after the error.

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/team/summary/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' | python3 -m json.tool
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

## Record Not Found Or Not Owned By Leader

HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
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

## Initial Team Page Load

Use:

```text
GET /api/v1/team
```

This gives one complete bootstrap payload:

- members
- category options
- team-wide goals
- strengths/gaps
- culture assessment
- org chart
- latest summary

The frontend can still call narrower endpoints after mutations.

## Team Member Create/Edit

Use:

```text
POST  /api/v1/team/members
PATCH /api/v1/team/members/{member}
```

Use `category_key` rather than `category_id` where possible.

## Team Member Archive

Use:

```text
DELETE /api/v1/team/members/{member}
```

Do not remove the member from UI as if hard-deleted until the API succeeds. After success, show archived status or remove from the active list depending on UX.

## Team Member Invite

Use:

```text
POST /api/v1/team/members/{member}/invite
```

The backend sends the invite email. Frontend should not construct or send the invite email itself.

## Individual Member Goals

Use:

```text
POST  /api/v1/team/members/{member}/goals
PATCH /api/v1/team/members/{member}/goals/{goal}
```

These are assigned to a specific team member.

## Team-Wide Goals

Use:

```text
GET   /api/v1/team/goals
POST  /api/v1/team/goals
PATCH /api/v1/team/goals/{goal}
```

These are collective team goals. Do not mix them into a member's personal assigned goals.

## Strengths And Gaps

Use:

```text
GET    /api/v1/team/attributes
POST   /api/v1/team/attributes
DELETE /api/v1/team/attributes/{attribute}
```

Use `type = strength` for strengths and `type = gap` for gaps.

## Culture/Cadence

Use:

```text
GET   /api/v1/team/culture
PATCH /api/v1/team/culture
```

Render options from API. Do not hardcode only positive culture states.

## Org Chart

Use:

```text
GET   /api/v1/team/org-chart
PATCH /api/v1/team/org-chart
```

PATCH is full replacement. Send all nodes.

## Team Summary

Use:

```text
GET  /api/v1/team/summary
POST /api/v1/team/summary/generate
```

Generate summary after the leader has enough team data to summarize. The backend builds `input_snapshot` from current team records.

---

# Phase 6 Smoke Test Sequence

This is a technical API flow the frontend team can use with a leader token.

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"
```

## 1. Fetch Team Bootstrap

```bash
curl -s "$APP_URL/api/v1/team" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- `data.categories` includes active lookup values.
- `data.members` is an array.

## 2. Create Member

```bash
CREATE_MEMBER_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/team/members" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Phase Six Test Member",
    "email": "phase-six-member@example.com",
    "title": "Operations Lead",
    "category_key": "grow_in_existing_role"
  }')

echo "$CREATE_MEMBER_RESPONSE" | python3 -m json.tool
MEMBER_ID=$(echo "$CREATE_MEMBER_RESPONSE" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["member"]["id"])')
```

Expected:

- `success = true`
- `message = Team member created.`
- member has category key `grow_in_existing_role`.

## 3. Add Member Goal

```bash
curl -s -X POST "$APP_URL/api/v1/team/members/$MEMBER_ID/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Own weekly operations review",
    "description": "Run agenda and follow-ups.",
    "status": "not_started",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

Expected:

- member goal created.
- goal has `team_member_id = MEMBER_ID`.

## 4. Add Team-Wide Goal

```bash
curl -s -X POST "$APP_URL/api/v1/team/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Improve meeting rhythm",
    "description": "Create weekly team meeting with written action owners.",
    "status": "not_started",
    "due_date": "2026-09-30"
  }' | python3 -m json.tool
```

Expected:

- team-wide goal created.
- this is separate from member assigned goals.

## 5. Add Strength And Gap

```bash
curl -s -X POST "$APP_URL/api/v1/team/attributes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "type": "strength",
    "label": "Strong client follow-through",
    "description": "The team reliably closes loops with clients."
  }' | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/team/attributes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "type": "gap",
    "label": "Unclear meeting rhythm",
    "description": "Meetings happen reactively and follow-up is inconsistent."
  }' | python3 -m json.tool
```

Expected:

- one `strength` attribute.
- one `gap` attribute.

## 6. Save Weak/No-Process Culture State

```bash
curl -s -X PATCH "$APP_URL/api/v1/team/culture" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "culture_option_key": "weak_rebuilding",
    "meeting_cadence_option_key": "no_recurring_meetings",
    "review_cadence_option_key": "no_formal_reviews",
    "notes": "Team needs stronger trust and operating rhythm."
  }' | python3 -m json.tool
```

Expected:

- `culture_option.key = weak_rebuilding`
- `meeting_cadence_option.key = no_recurring_meetings`
- `review_cadence_option.key = no_formal_reviews`

## 7. Save Org Chart

```bash
curl -s -X PATCH "$APP_URL/api/v1/team/org-chart" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"nodes\": [
      {
        \"client_id\": \"root\",
        \"team_member_id\": $MEMBER_ID,
        \"parent_client_id\": null,
        \"label\": \"Operations\",
        \"role_title\": \"Operations Lead\",
        \"sort_order\": 0
      }
    ]
  }" | python3 -m json.tool
```

Expected:

- org chart node created.
- returned `team_member.id = MEMBER_ID`.

## 8. Generate Team Summary

```bash
curl -s -X POST "$APP_URL/api/v1/team/summary/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' | python3 -m json.tool
```

Expected:

- `success = true`
- `message = Team summary generated.`
- `summary.input_snapshot.team_member_count` reflects members.
- `summary.input_snapshot.category_counts` includes private category counts.
- `summary.input_snapshot.attributes` includes strength/gap records.
- `summary.generated_by_ai_job_id` is an integer.

## 9. Refetch Team Overview

```bash
curl -s "$APP_URL/api/v1/team" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- created member appears.
- private category appears in leader view.
- team goals appear under `team_goals`.
- strengths/gaps appear under `attributes`.
- culture appears under `culture`.
- org chart appears under `org_chart`.
- latest team summary appears under `summary`.

---

# Concept Acceptance Checklist

Use this after technical API testing.

## Team Member Categories

Pass criteria:

- Leader can assign a category to a team member.
- Leader sees category key/label in leader-facing team management.
- Category comes from configurable lookup content.
- Category records include `content_status`, `source`, and `requires_client_approval`.

Fail criteria:

- Category labels are hardcoded only in frontend.
- Category is treated as public team-member-visible data.

## Team Member Privacy

Pass criteria:

- Phase 6 leader UI can show private category labels.
- Future team-member portal must not expose private category fields.

Fail criteria:

- Team member portal response includes category ID/key/label.
- Team member can see other team members' leader-assigned private goals.

## Team-Wide Goals

Pass criteria:

- Team-wide goals are separate from individual member goals.
- Team-wide goal data appears in `team_goals`.
- Member-specific assigned goals appear under the member or member-goal endpoints.

Fail criteria:

- Team-wide goals are mixed into one member's goal list.
- Member goals are treated as collective team goals.

## Strengths And Gaps

Pass criteria:

- Strengths are stored with `type = strength`.
- Gaps are stored with `type = gap`.
- Both are collective team records.

Fail criteria:

- Strengths/gaps are saved only in frontend state.
- Strengths/gaps are attached to one member when the UI means the collective team.

## Culture/Cadence

Pass criteria:

- Culture options include weak/rebuilding and unclear/reactive states.
- Meeting cadence options include no recurring meetings and ad hoc only.
- Review cadence options include no formal reviews and informal/problem-only states.
- Frontend renders negative/no-process states as valid choices.

Fail criteria:

- UI only supports positive culture values.
- UI hides no-meeting or no-review options.

## Team Summary

Pass criteria:

- Summary generation uses team members, categories, team goals, strengths, gaps, and culture/cadence.
- Summary has `input_snapshot`.
- Summary has `generated_by_ai_job_id`.
- AI failure returns retryable `502` and does not replace current summary.

Fail criteria:

- Summary is generated from only one member.
- Summary has no traceability to input snapshot or AI job.
- Current summary disappears on failed generation.

