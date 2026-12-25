# Phase 7 API Documentation - Team Member Web Portal

## Scope

Phase 7 implements the limited private team-member web portal. This is still web, not the mobile app.

Build:

- Invite acceptance registration flow
- Team member home
- Member profile
- Leader-assigned goals
- Team-member self-created goals
- Member training
- Career path view
- Career path generation

Use this API base URL:

```text
https://api.2pmsuite.com
```

The frontend invite link format is:

```text
https://2pmsuite.com/register?invite_token={token}&email={email}
```

## Phase 7 Endpoints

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

Related training action endpoints already available to team-member-owned training assignments:

```text
PATCH /api/v1/training/assignments/{assignment}
POST  /api/v1/training/assignments/{assignment}/reflections
GET   /api/v1/training/modules
```

## Auth Requirements

`POST /api/v1/register` is public.

All `/api/v1/member/...` and training action endpoints are protected.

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

All `/api/v1/member/...` endpoints require:

```text
role = team_member
```

They also require the logged-in user to be linked to a `team_members` record through invite acceptance.

Leader users should not use member endpoints. Team member users should not access leader-only endpoints such as:

```text
GET /api/v1/team
GET /api/v1/leader/profile
```

Wrong role or no linked member record returns a not-found member response:

```json
{
  "success": false,
  "message": "No linked team member record found."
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
- On `404`, show missing member/linkage state.
- On `422`, show field errors from `errors`.
- On `502 AI generation failed.`, show a retryable AI error and keep the current career path visible.

## Product And Privacy Rules

- Team member portal is limited and private to the logged-in team member.
- Team member portal must not expose leader/admin-private category data.
- Member responses must not include:
  - `category_id`
  - `category.key`
  - `category.label`
  - private leader category descriptions
  - leader internal ratings
  - admin notes
  - other team members' goals or profile data
- Assigned goals and self goals are separate:
  - `assigned_goals`: created by leader for this member.
  - `self_goals`: created by this team member.
- Member profile `strengths` and `gaps` are team-member self-profile arrays.
- Phase 6 leader-managed team strengths/gaps remain collective `team_attributes`; do not confuse them with Phase 7 member profile strengths/gaps.
- Career path generation should never expose private leader category labels.
- Career path regeneration creates a new active version and deactivates old versions.

## PATCH Preservation Caution

For Phase 7 PATCH endpoints, send the current value for nullable fields you want to preserve.

Important examples:

- `PATCH /member/profile`: send the full current profile arrays if the UI edits only one profile section.
- `PATCH /member/goals/{goal}`: include current `due_date` if the due date should remain set.
- `PATCH /training/assignments/{assignment}`: include current `due_at` if the due date should remain set.

Use `null` only when the user intentionally clears a nullable value.

---

## Shared Value Sets

### User Role

```text
leader
team_member
```

Team member invite registration forces:

```text
team_member
```

Even if the frontend accidentally sends another role with a valid invite token, the backend treats the invite flow as team-member registration.

### Team Member Status

```text
active
invited
archived
```

After successful invite acceptance, the linked team member status becomes:

```text
active
```

### Goal Status

```text
not_started
in_progress
complete
paused
archived
```

Default when creating a self goal:

```text
not_started
```

There is no public DELETE endpoint for member self goals. Use:

```json
{ "status": "archived" }
```

### Training Assignment Status

```text
locked
available
in_progress
complete
```

### Training Assignment Owner Type

```text
leader
team_member
```

Phase 7 member training should only show:

```text
assignable_type = team_member
assignable_id = current member id
```

### Training Source Type

```text
leadership_style
focus_area
leadership_goal
career_path
```

Phase 7 career-path training uses:

```text
career_path
```

### Generation Source

```text
user
ai
admin
```

Career path generation currently uses:

```text
ai
```

---

## Shared Objects

### Member Profile Object

This is safe for the team member portal. It intentionally omits category fields.

```json
{
  "id": 12,
  "name": "David Kim",
  "email": "david@example.com",
  "title": "Operations Manager",
  "status": "active",
  "profile": {
    "id": 8,
    "experience": [
      "5 years in operations",
      "Customer onboarding"
    ],
    "education": [
      "BBA Operations"
    ],
    "strengths": [
      "Follow-through",
      "Process improvement"
    ],
    "gaps": [
      "Delegation",
      "Executive communication"
    ],
    "career_aspirations": "Move into Director of Operations",
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

Privacy check:

```text
This object must not contain category_id, category, category key, or category label.
```

### Leader-Assigned Goal Object

Read-only to the team member except for any future status UX explicitly approved by backend/product. Created and managed from leader Phase 6 endpoints.

```json
{
  "id": 21,
  "team_member_id": 12,
  "title": "Lead weekly operations review",
  "description": "Own the weekly agenda and follow-up actions.",
  "status": "not_started",
  "due_date": "2026-09-30",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

Privacy check:

```text
This object does not expose leader_id.
```

### Member Self Goal Object

Created and managed by the logged-in team member.

```json
{
  "id": 31,
  "team_member_id": 12,
  "title": "Prepare for Operations Director role",
  "description": "Build stronger planning and delegation habits.",
  "status": "not_started",
  "due_date": "2026-12-31",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Training Assignment Object

```json
{
  "id": 44,
  "assignable_type": "team_member",
  "assignable_id": 12,
  "training_module_id": 7,
  "module": {
    "id": 7,
    "key": "team-member-career-reflection",
    "title": "Team Member Career Reflection",
    "category": "career_path",
    "audience_type": "team_member",
    "content": "Private team member career-path reflection placeholder for a later portal phase.",
    "prompt_text": "What skill would you like to grow next?",
    "sort_order": 70,
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null,
    "created_at": "2026-06-08T10:00:00+00:00",
    "updated_at": "2026-06-08T10:00:00+00:00"
  },
  "source_type": "career_path",
  "source_id": 9,
  "status": "available",
  "unlock_order": 1,
  "unlocks_at": "2026-06-08T10:00:00+00:00",
  "due_at": null,
  "reflections": [],
  "completed_at": null,
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Training Reflection Object

```json
{
  "id": 18,
  "assignment_id": 44,
  "user_id": 22,
  "reflection": "I want to improve delegation and weekly planning.",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

### Career Path Object

```json
{
  "id": 9,
  "team_member_id": 12,
  "version_number": 1,
  "current_role": "Operations Manager",
  "desired_role": "Director of Operations",
  "target_timeline": "12 months",
  "recommendation_summary": "Career path recommendation from Operations Manager toward Director of Operations: focus on one visible growth project, one skill-building rhythm, and one feedback loop with the leader.",
  "generation_source": "ai",
  "is_active": true,
  "generated_by_ai_job_id": 27,
  "generated_at": "2026-06-08T10:00:00+00:00",
  "created_at": "2026-06-08T10:00:00+00:00",
  "updated_at": "2026-06-08T10:00:00+00:00"
}
```

---

# Endpoints

## 1. Register With Team Member Invite

### Endpoint: auth.register.invited-team-member

#### Summary

Accept a team member invite, create a `team_member` user, link the user to the existing team member record, and return a bearer token.

#### URL

```text
/api/v1/register
```

#### Method

```text
POST
```

#### Authentication

Public endpoint.

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `name` | yes | string | Max 255 |
| `email` | yes | email string | Must match invite email |
| `password` | yes | string | Min 8 |
| `password_confirmation` | yes | string | Must match `password` |
| `invite_token` | yes for Phase 7 | string | Also accepts camelCase `inviteToken` |
| `phone` | no | string | Max 50 |

Do not send `role` for invite registration. Backend forces `role = team_member` when `invite_token` is valid.

#### Request Body

```json
{
  "name": "David Kim",
  "email": "david@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "invite_token": "plain-token-from-invite-url"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "1|abcdef...",
    "user": {
      "id": 22,
      "name": "David Kim",
      "email": "david@example.com",
      "role": "team_member",
      "phone": null,
      "is_active": true,
      "email_verified_at": null,
      "last_login_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "member": {
      "id": 12,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "status": "active",
      "profile": {
        "id": 8,
        "experience": [],
        "education": [],
        "strengths": [],
        "gaps": [],
        "career_aspirations": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Invalid Invite Token

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "invite_token": ["The invite token is invalid."]
  }
}
```

#### Expired Invite Token

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "invite_token": ["The invite token has expired."]
  }
}
```

#### Email Does Not Match Invite

HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": ["This invite is for a different email address."]
  }
}
```

#### cURL

```bash
export APP_URL="https://api.2pmsuite.com"

curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "David Kim",
    "email": "david@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "invite_token": "plain-token-from-invite-url"
  }' | python3 -m json.tool
```

---

## 2. Get Member Home

### Endpoint: member.home

#### Summary

Fetch the member portal dashboard payload for the logged-in team member.

#### URL

```text
/api/v1/member/home
```

#### Method

```text
GET
```

#### Authentication

Requires team member bearer token.

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Member home retrieved.",
  "data": {
    "member": {
      "id": 12,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "status": "active",
      "profile": {
        "id": 8,
        "experience": ["5 years in operations"],
        "education": ["BBA Operations"],
        "strengths": ["Follow-through"],
        "gaps": ["Delegation"],
        "career_aspirations": "Move into Director of Operations",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "assigned_goals": [],
    "self_goals": [],
    "training": [],
    "career_path": null
  }
}
```

#### Privacy Requirements

The response must not contain:

```text
category_id
category
grow_in_existing_role
keep_in_existing_role
transition_to_new_role
new_to_role
leader_id
admin_notes
```

Note: assigned/self goals include `team_member_id`, which is safe because it is the member's own ID.

#### cURL

```bash
TOKEN="<team_member_token>"

curl -s -X GET "$APP_URL/api/v1/member/home" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 3. Get Member Profile

### Endpoint: member.profile.show

#### Summary

Fetch the logged-in team member's safe profile data.

#### URL

```text
/api/v1/member/profile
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
  "message": "Member profile retrieved.",
  "data": {
    "member": {
      "id": 12,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "status": "active",
      "profile": {
        "id": 8,
        "experience": [],
        "education": [],
        "strengths": [],
        "gaps": [],
        "career_aspirations": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/member/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 4. Update Member Profile

### Endpoint: member.profile.update

#### Summary

Create or update the logged-in team member's self-profile.

#### URL

```text
/api/v1/member/profile
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `experience` | no | array | Self-profile entries |
| `education` | no | array | Self-profile entries |
| `strengths` | no | array | Member self-reported strengths |
| `gaps` | no | array | Member self-reported gaps |
| `career_aspirations` | no | string or null | Also accepts camelCase `careerAspirations` |

Use arrays of strings unless the frontend intentionally owns a richer object shape. Backend stores JSON arrays as-is.

#### Request Body

```json
{
  "experience": [
    "5 years in operations",
    "Customer onboarding"
  ],
  "education": [
    "BBA Operations"
  ],
  "strengths": [
    "Follow-through",
    "Process improvement"
  ],
  "gaps": [
    "Delegation",
    "Executive communication"
  ],
  "career_aspirations": "Move into Director of Operations"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Member profile updated.",
  "data": {
    "member": {
      "id": 12,
      "name": "David Kim",
      "email": "david@example.com",
      "title": "Operations Manager",
      "status": "active",
      "profile": {
        "id": 8,
        "experience": [
          "5 years in operations",
          "Customer onboarding"
        ],
        "education": [
          "BBA Operations"
        ],
        "strengths": [
          "Follow-through",
          "Process improvement"
        ],
        "gaps": [
          "Delegation",
          "Executive communication"
        ],
        "career_aspirations": "Move into Director of Operations",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Frontend Notes

- Treat this as a full profile-save operation.
- Send existing arrays when editing only one section.
- Do not add leader-private category fields to this form.

#### cURL

```bash
curl -s -X PATCH "$APP_URL/api/v1/member/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "experience": ["5 years in operations", "Customer onboarding"],
    "education": ["BBA Operations"],
    "strengths": ["Follow-through", "Process improvement"],
    "gaps": ["Delegation", "Executive communication"],
    "career_aspirations": "Move into Director of Operations"
  }' | python3 -m json.tool
```

---

## 5. Get Member Goals

### Endpoint: member.goals.index

#### Summary

Fetch leader-assigned goals and member-created self goals for the logged-in team member.

#### URL

```text
/api/v1/member/goals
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
  "message": "Member goals retrieved.",
  "data": {
    "assigned_goals": [
      {
        "id": 21,
        "team_member_id": 12,
        "title": "Lead weekly operations review",
        "description": "Own the weekly agenda and follow-up actions.",
        "status": "not_started",
        "due_date": "2026-09-30",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ],
    "self_goals": [
      {
        "id": 31,
        "team_member_id": 12,
        "title": "Prepare for Operations Director role",
        "description": "Build stronger planning and delegation habits.",
        "status": "not_started",
        "due_date": "2026-12-31",
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
  }
}
```

#### Frontend Notes

- Render `assigned_goals` and `self_goals` as separate groups.
- Do not merge them into one untyped list.
- Team member can create/update only `self_goals`.

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/member/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 6. Create Member Self Goal

### Endpoint: member.goals.store

#### Summary

Create a self goal for the logged-in team member.

#### URL

```text
/api/v1/member/goals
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
  "title": "Prepare for Operations Director role",
  "description": "Build stronger planning and delegation habits.",
  "status": "not_started",
  "due_date": "2026-12-31"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Member self goal created.",
  "data": {
    "goal": {
      "id": 31,
      "team_member_id": 12,
      "title": "Prepare for Operations Director role",
      "description": "Build stronger planning and delegation habits.",
      "status": "not_started",
      "due_date": "2026-12-31",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/member/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Prepare for Operations Director role",
    "description": "Build stronger planning and delegation habits.",
    "status": "not_started",
    "due_date": "2026-12-31"
  }' | python3 -m json.tool
```

---

## 7. Update Member Self Goal

### Endpoint: member.goals.update

#### Summary

Update a self goal owned by the logged-in team member.

#### URL

```text
/api/v1/member/goals/{goal}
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
  "title": "Prepare for Operations Director role",
  "description": "Build stronger planning and delegation habits.",
  "status": "in_progress",
  "due_date": "2026-12-31"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Member self goal updated.",
  "data": {
    "goal": {
      "id": 31,
      "team_member_id": 12,
      "title": "Prepare for Operations Director role",
      "description": "Build stronger planning and delegation habits.",
      "status": "in_progress",
      "due_date": "2026-12-31",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Not Found Or Not Owned

HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

#### cURL

```bash
SELF_GOAL_ID=31

curl -s -X PATCH "$APP_URL/api/v1/member/goals/$SELF_GOAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Prepare for Operations Director role",
    "description": "Build stronger planning and delegation habits.",
    "status": "in_progress",
    "due_date": "2026-12-31"
  }' | python3 -m json.tool
```

---

## 8. Get Member Training

### Endpoint: member.training.index

#### Summary

Fetch training assignments owned by the logged-in team member.

#### URL

```text
/api/v1/member/training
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
  "message": "Member training retrieved.",
  "data": {
    "assignments": [
      {
        "id": 44,
        "assignable_type": "team_member",
        "assignable_id": 12,
        "training_module_id": 7,
        "module": {
          "id": 7,
          "key": "team-member-career-reflection",
          "title": "Team Member Career Reflection",
          "category": "career_path",
          "audience_type": "team_member",
          "content": "Private team member career-path reflection placeholder for a later portal phase.",
          "prompt_text": "What skill would you like to grow next?",
          "sort_order": 70,
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null,
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        },
        "source_type": "career_path",
        "source_id": 9,
        "status": "available",
        "unlock_order": 1,
        "unlocks_at": "2026-06-08T10:00:00+00:00",
        "due_at": null,
        "reflections": [],
        "completed_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      }
    ]
  }
}
```

#### Frontend Notes

- Only render assignments where `assignable_type = team_member`.
- `module.audience_type` should be `team_member` or `both`.
- Training records are usually created when career path generation assigns a career-path module.

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/member/training" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 9. Get Member Career Path

### Endpoint: member.career-path.show

#### Summary

Fetch the active career path for the logged-in team member.

#### URL

```text
/api/v1/member/career-path
```

#### Method

```text
GET
```

#### Success Response

HTTP status: `200`

When no career path exists:

```json
{
  "success": true,
  "message": "Member career path retrieved.",
  "data": {
    "career_path": null
  }
}
```

When a career path exists:

```json
{
  "success": true,
  "message": "Member career path retrieved.",
  "data": {
    "career_path": {
      "id": 9,
      "team_member_id": 12,
      "version_number": 1,
      "current_role": "Operations Manager",
      "desired_role": "Director of Operations",
      "target_timeline": "12 months",
      "recommendation_summary": "Career path recommendation from Operations Manager toward Director of Operations: focus on one visible growth project, one skill-building rhythm, and one feedback loop with the leader.",
      "generation_source": "ai",
      "is_active": true,
      "generated_by_ai_job_id": 27,
      "generated_at": "2026-06-08T10:00:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/member/career-path" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## 10. Generate Member Career Path

### Endpoint: member.career-path.generate

#### Summary

Generate a private career path for the logged-in team member. This creates a new active career path version and deactivates older versions.

#### URL

```text
/api/v1/member/career-path/generate
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `current_role` | no | string | Max 255; also accepts camelCase `currentRole`; defaults to member title |
| `desired_role` | no | string | Max 255; also accepts camelCase `desiredRole`; defaults to profile `career_aspirations` |
| `target_timeline` | no | string | Max 255; also accepts camelCase `targetTimeline` |

#### Request Body

```json
{
  "current_role": "Operations Manager",
  "desired_role": "Director of Operations",
  "target_timeline": "12 months"
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Member career path generated.",
  "data": {
    "career_path": {
      "id": 9,
      "team_member_id": 12,
      "version_number": 1,
      "current_role": "Operations Manager",
      "desired_role": "Director of Operations",
      "target_timeline": "12 months",
      "recommendation_summary": "Career path recommendation from Operations Manager toward Director of Operations: focus on one visible growth project, one skill-building rhythm, and one feedback loop with the leader.",
      "generation_source": "ai",
      "is_active": true,
      "generated_by_ai_job_id": 27,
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
    "ai": ["OpenAI response key [recommendation_summary] must be a string."]
  }
}
```

Frontend rule:

- Treat `502` as retryable.
- Do not clear the current active career path on failure.
- Keep the generate/regenerate button available after the error.

#### Side Effect

Career path generation assigns the team-member career reflection training module if available:

```text
team-member-career-reflection
```

After a successful generation, refetch:

```text
GET /api/v1/member/training
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/member/career-path/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "current_role": "Operations Manager",
    "desired_role": "Director of Operations",
    "target_timeline": "12 months"
  }' | python3 -m json.tool
```

---

# Related Training Action Endpoints

These endpoints are not under `/api/v1/member/...`, but they are ownership-scoped and can be used by team members for their own training assignments.

## 11. Update Training Assignment

### Endpoint: training.assignments.update

#### Summary

Update status or due date for a training assignment owned by the current actor. In Phase 7 this means the assignment must belong to the logged-in team member.

#### URL

```text
/api/v1/training/assignments/{assignment}
```

#### Method

```text
PATCH
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `status` | no | string | `locked`, `available`, `in_progress`, `complete` |
| `due_at` | no | datetime or null | Also accepts camelCase `dueAt`; include current value to preserve |

#### Request Body

```json
{
  "status": "complete"
}
```

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Training assignment updated.",
  "data": {
    "assignment": {
      "id": 44,
      "assignable_type": "team_member",
      "assignable_id": 12,
      "training_module_id": 7,
      "module": {
        "id": 7,
        "key": "team-member-career-reflection",
        "title": "Team Member Career Reflection",
        "category": "career_path",
        "audience_type": "team_member",
        "content": "Private team member career-path reflection placeholder for a later portal phase.",
        "prompt_text": "What skill would you like to grow next?",
        "sort_order": 70,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "source_type": "career_path",
      "source_id": 9,
      "status": "complete",
      "unlock_order": 1,
      "unlocks_at": "2026-06-08T10:00:00+00:00",
      "due_at": null,
      "reflections": [],
      "completed_at": "2026-06-08T10:00:00+00:00",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### Not Found Or Not Owned

HTTP status: `404`

```json
{
  "success": false,
  "message": "Not found"
}
```

#### cURL

```bash
ASSIGNMENT_ID=44

curl -s -X PATCH "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"status":"complete"}' | python3 -m json.tool
```

---

## 12. Add Training Reflection

### Endpoint: training.assignments.reflections.store

#### Summary

Add a reflection note to a training assignment owned by the logged-in team member.

#### URL

```text
/api/v1/training/assignments/{assignment}/reflections
```

#### Method

```text
POST
```

#### Body Fields

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `reflection` | yes | string | Reflection note |

#### Request Body

```json
{
  "reflection": "I want to improve delegation and weekly planning."
}
```

#### Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Training reflection created.",
  "data": {
    "reflection": {
      "id": 18,
      "assignment_id": 44,
      "user_id": 22,
      "reflection": "I want to improve delegation and weekly planning.",
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    },
    "assignment": {
      "id": 44,
      "assignable_type": "team_member",
      "assignable_id": 12,
      "training_module_id": 7,
      "module": {
        "id": 7,
        "key": "team-member-career-reflection",
        "title": "Team Member Career Reflection",
        "category": "career_path",
        "audience_type": "team_member",
        "content": "Private team member career-path reflection placeholder for a later portal phase.",
        "prompt_text": "What skill would you like to grow next?",
        "sort_order": 70,
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null,
        "created_at": "2026-06-08T10:00:00+00:00",
        "updated_at": "2026-06-08T10:00:00+00:00"
      },
      "source_type": "career_path",
      "source_id": 9,
      "status": "available",
      "unlock_order": 1,
      "unlocks_at": "2026-06-08T10:00:00+00:00",
      "due_at": null,
      "reflections": [
        {
          "id": 18,
          "assignment_id": 44,
          "user_id": 22,
          "reflection": "I want to improve delegation and weekly planning.",
          "created_at": "2026-06-08T10:00:00+00:00",
          "updated_at": "2026-06-08T10:00:00+00:00"
        }
      ],
      "completed_at": null,
      "created_at": "2026-06-08T10:00:00+00:00",
      "updated_at": "2026-06-08T10:00:00+00:00"
    }
  }
}
```

#### cURL

```bash
curl -s -X POST "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID/reflections" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"reflection":"I want to improve delegation and weekly planning."}' | python3 -m json.tool
```

---

## 13. List Team Member Training Modules

### Endpoint: training.modules.index

#### Summary

List training module content visible to the current user. For team members, only `team_member` and `both` audience modules are returned.

#### URL

```text
/api/v1/training/modules
```

#### Method

```text
GET
```

#### Query Params

| Field | Required | Type | Notes |
| --- | --- | --- | --- |
| `category` | no | string | Optional filter, e.g. `career_path` |
| `audience_type` | no | string | For team member, only `team_member` or `both` can return rows |

#### Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Training modules retrieved.",
  "data": {
    "modules": [
      {
        "id": 7,
        "key": "team-member-career-reflection",
        "title": "Team Member Career Reflection",
        "category": "career_path",
        "audience_type": "team_member",
        "content": "Private team member career-path reflection placeholder for a later portal phase.",
        "prompt_text": "What skill would you like to grow next?",
        "sort_order": 70,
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
```

#### cURL

```bash
curl -s -X GET "$APP_URL/api/v1/training/modules?category=career_path" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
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

## No Linked Team Member

HTTP status: `404`

```json
{
  "success": false,
  "message": "No linked team member record found."
}
```

## Record Not Found Or Not Owned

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

## AI Generation Failure

HTTP status: `502`

```json
{
  "success": false,
  "message": "AI generation failed.",
  "errors": {
    "ai": ["Reason from AI service."]
  }
}
```

---

# Recommended Frontend Wiring

## Invite Acceptance

Use the invite URL query params:

```text
/register?invite_token={token}&email={email}
```

Frontend should:

- Prefill email from query param.
- Keep email editable only if product wants it, but backend requires exact invite email match.
- Submit `invite_token` to `POST /api/v1/register`.
- Store returned bearer token.
- Route team member to member portal home.

## Member Portal Home

Use:

```text
GET /api/v1/member/home
```

This gives one safe bootstrap payload:

- member profile
- leader-assigned goals
- self goals
- training
- active career path

## Member Profile

Use:

```text
GET   /api/v1/member/profile
PATCH /api/v1/member/profile
```

Member profile supports self-reported strengths/gaps, but these are not leader-private categories and are not Phase 6 collective team attributes.

## Goals

Use:

```text
GET   /api/v1/member/goals
POST  /api/v1/member/goals
PATCH /api/v1/member/goals/{goal}
```

Render:

- `assigned_goals` as leader-assigned.
- `self_goals` as member-created/editable.

## Training

Use:

```text
GET /api/v1/member/training
```

Optional training actions:

```text
PATCH /api/v1/training/assignments/{assignment}
POST  /api/v1/training/assignments/{assignment}/reflections
```

## Career Path

Use:

```text
GET  /api/v1/member/career-path
POST /api/v1/member/career-path/generate
```

On generation success, also refetch:

```text
GET /api/v1/member/training
```

because career path generation can assign a career-path training module.

---

# Phase 7 Smoke Test Sequence

This sequence assumes a leader already created and invited a team member in Phase 6.

```bash
export APP_URL="https://api.2pmsuite.com"
INVITE_TOKEN="<invite_token_from_phase_6_invite_response_or_email>"
INVITE_EMAIL="david@example.com"
```

## 1. Register Team Member With Invite

```bash
REGISTER_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"name\": \"David Kim\",
    \"email\": \"$INVITE_EMAIL\",
    \"password\": \"password123\",
    \"password_confirmation\": \"password123\",
    \"invite_token\": \"$INVITE_TOKEN\"
  }")

echo "$REGISTER_RESPONSE" | python3 -m json.tool
TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["token"])')
```

Expected:

- `success = true`
- `data.user.role = team_member`
- `data.member.status = active`
- `data.member` has no category fields.

## 2. Confirm Leader Routes Are Blocked

```bash
curl -s -X GET "$APP_URL/api/v1/team" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `403 Forbidden.`

## 3. Fetch Member Home

```bash
curl -s -X GET "$APP_URL/api/v1/member/home" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `success = true`
- response includes only the current member's safe data.
- response does not include private category label or category key.

## 4. Update Member Profile

```bash
curl -s -X PATCH "$APP_URL/api/v1/member/profile" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "experience": ["5 years in operations"],
    "education": ["BBA Operations"],
    "strengths": ["Follow-through", "Process improvement"],
    "gaps": ["Delegation"],
    "career_aspirations": "Director of Operations"
  }' | python3 -m json.tool
```

Expected:

- profile updated.
- response still has no private category fields.

## 5. Create Member Self Goal

```bash
CREATE_GOAL_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/member/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "title": "Prepare for Operations Director role",
    "description": "Build stronger planning and delegation habits.",
    "status": "not_started",
    "due_date": "2026-12-31"
  }')

echo "$CREATE_GOAL_RESPONSE" | python3 -m json.tool
SELF_GOAL_ID=$(echo "$CREATE_GOAL_RESPONSE" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["goal"]["id"])')
```

Expected:

- self goal created.
- goal appears under `self_goals`, not `assigned_goals`.

## 6. Fetch Member Goals

```bash
curl -s -X GET "$APP_URL/api/v1/member/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected:

- `assigned_goals` and `self_goals` are separate arrays.

## 7. Generate Career Path

```bash
curl -s -X POST "$APP_URL/api/v1/member/career-path/generate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "current_role": "Operations Manager",
    "desired_role": "Director of Operations",
    "target_timeline": "12 months"
  }' | python3 -m json.tool
```

Expected:

- `success = true`
- career path has `is_active = true`.
- career path has `generated_by_ai_job_id`.
- career path text does not reveal private category labels.

## 8. Fetch Member Training

```bash
TRAINING_RESPONSE=$(curl -s -X GET "$APP_URL/api/v1/member/training" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json")

echo "$TRAINING_RESPONSE" | python3 -m json.tool
ASSIGNMENT_ID=$(echo "$TRAINING_RESPONSE" | python3 -c 'import json,sys; data=json.load(sys.stdin)["data"]["assignments"]; print(data[0]["id"] if data else "")')
```

Expected:

- assignments have `assignable_type = team_member`.
- module audience is `team_member` or `both`.

## 9. Optional: Complete Training Assignment

```bash
curl -s -X PATCH "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"status":"complete"}' | python3 -m json.tool
```

Expected:

- assignment status becomes `complete`.
- `completed_at` is set.

## 10. Optional: Add Reflection

```bash
curl -s -X POST "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID/reflections" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"reflection":"I want to improve delegation and weekly planning."}' | python3 -m json.tool
```

Expected:

- reflection created.
- assignment response includes the new reflection.

---

# Concept Acceptance Checklist

Use this after technical API testing.

## Invite Acceptance

Pass criteria:

- Team member can register with invite token.
- Created user has `role = team_member`.
- Existing team member record is linked to the new user.
- Invite is accepted and member status becomes `active`.

Fail criteria:

- Invite registration creates a leader account.
- Invite can be accepted with the wrong email.
- Member user is not linked to team member record.

## Privacy

Pass criteria:

- `GET /api/v1/member/home` does not include category fields.
- `GET /api/v1/member/profile` does not include category fields.
- Member cannot access `GET /api/v1/team`.
- Member cannot see other team members' data.

Fail criteria:

- Response includes `category_id`, `category.key`, `category.label`, or a private category string such as `grow_in_existing_role`.
- Response includes leader internal ratings or admin notes.
- Response includes another team member's goals.

## Goals

Pass criteria:

- Leader-assigned goals and self goals are separate arrays.
- Team member can create/update only self goals.
- Self goal archive uses `status = archived`.

Fail criteria:

- Assigned goals and self goals are merged without type.
- Team member can update a leader-assigned goal through `/member/goals/{goal}`.

## Training

Pass criteria:

- Team member training returns only `assignable_type = team_member`.
- Module audience is `team_member` or `both`.
- Training status/reflection actions cannot modify leader assignments.

Fail criteria:

- Team member sees leader training assignments.
- Team member can update a leader assignment ID.

## Career Path

Pass criteria:

- Career path generation creates an active version.
- Older generated versions are made inactive.
- Result has `generated_by_ai_job_id`.
- AI failure returns retryable `502` and does not clear current active career path.
- Career path text does not expose leader-only category labels.

Fail criteria:

- Career path includes private category labels.
- Failed generation replaces or deletes current career path.
- Career path is generated with no traceability.

