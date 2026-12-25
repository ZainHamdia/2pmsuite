# Phase 4 API Documentation - Leadership Goals And Training

## Scope

Phase 4 turns the completed leadership assessment into development work:

- Assessment-derived focus areas
- Create leadership goals from focus areas
- Create custom leadership goals
- Goal progress/status updates
- Leadership training plan
- Generate training assignments
- Training module lookup
- Training assignment progress
- Training reflection notes

Use this API base URL:

```text
https://api.2pmsuite.com
```

Phase 4 assumes:

- Phase 1 auth is complete and a bearer token is available.
- Phase 3 leadership assessment has been completed if the user wants focus areas and generated training.

## Phase 4 Endpoints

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

Already documented in Phase 2, but useful during onboarding:

```text
POST /api/v1/onboarding/complete-step
```

Use it after the frontend has actually completed the relevant Phase 4 work:

- `step_key: "goals"` after at least one leadership goal is created or accepted.
- `step_key: "training"` after the training plan is generated or the leader has reached the training step.

## Auth Requirements

All Phase 4 endpoints are protected.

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

Main Phase 4 screens are leader-focused.

Leader-only endpoints:

```text
GET   /api/v1/leadership/focus-areas
GET   /api/v1/leadership/goals
POST  /api/v1/leadership/goals
PATCH /api/v1/leadership/goals/{goal}
POST  /api/v1/leadership/goals/{goal}/updates
GET   /api/v1/leadership/training
POST  /api/v1/leadership/training/generate-plan
```

Shared protected endpoints:

```text
GET   /api/v1/training/modules
PATCH /api/v1/training/assignments/{assignment}
POST  /api/v1/training/assignments/{assignment}/reflections
```

For shared training endpoints, ownership is enforced:

- A leader can update only `assignable_type = leader` assignments for their own user ID.
- A team member can update only `assignable_type = team_member` assignments for their own team member record.
- The main web leader UI should only display leader-owned assignments.

Wrong role on leader-only endpoint, HTTP status: `403`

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
- On `404`, show missing/not-owned state.
- On `422`, show field errors from `errors`.

## Product Rules

- Leadership goals are development goals, not business plan objectives.
- Focus areas come from leadership assessment blind spots.
- Goals created from focus areas must keep `source_type = assessment_focus_area`.
- Training is grouped by product meaning:
  - Leadership Style
  - Focus Areas
  - Leadership Goals
- Leader training must not return team member career-path modules.
- Team member training must not leak into leader training.
- Training generation is deterministic backend logic in this phase, not a real-time OpenAI call.

---

## Shared Value Sets

### Leadership Goal Status

```text
not_started
in_progress
complete
paused
archived
```

### Leadership Goal Source Type

```text
assessment_focus_area
personal_leadership
team_leadership
business_leadership
```

For Phase 4 UI:

- Use `assessment_focus_area` when creating a goal from a returned focus area.
- Use `personal_leadership` for custom leadership development goals unless the UI has a clear reason to choose another source.

### Training Status

```text
locked
available
in_progress
complete
```

### Training Module Category

```text
leadership_style
focus_areas
leadership_goals
career_path
```

For Phase 4 leader UI, use:

```text
leadership_style
focus_areas
leadership_goals
```

Do not show `career_path` modules in the leader training plan.

### Training Module Audience Type

```text
leader
team_member
both
```

For leader screens, allowed module audience values are:

```text
leader
both
```

---

## Shared Data Shapes

### Focus Area

```json
{
  "id": 50,
  "leader_id": 14,
  "assessment_attempt_id": 22,
  "leadership_trait_id": 2,
  "trait": {
    "id": 2,
    "key": "strategy",
    "name": "Strategy",
    "description": "Ability to prioritize and align action with business direction.",
    "content_status": "prototype",
    "source": "project_notes",
    "requires_client_approval": true,
    "approved_at": null
  },
  "source_style_id": 3,
  "source_style": {
    "id": 3,
    "key": "coaching",
    "name": "Coaching"
  },
  "status": "active",
  "created_at": "2026-06-07T12:10:00+00:00",
  "updated_at": "2026-06-07T12:10:00+00:00"
}
```

### Leadership Goal

```json
{
  "id": 80,
  "leader_id": 14,
  "source_type": "assessment_focus_area",
  "focus_area_id": 50,
  "focus_area": {},
  "title": "Build Strategy leadership capability",
  "description": "Create a measurable leadership habit that improves Strategy.",
  "due_period": "Q3 2026",
  "status": "not_started",
  "updates": [],
  "completed_at": null,
  "created_at": "2026-06-07T12:20:00+00:00",
  "updated_at": "2026-06-07T12:20:00+00:00"
}
```

### Training Module

```json
{
  "id": 1,
  "key": "leadership-style-awareness",
  "title": "Leadership Style Awareness",
  "category": "leadership_style",
  "audience_type": "leader",
  "content": "Review how your dominant leadership style shows up in daily decisions, meetings, and coaching moments.",
  "prompt_text": "Where did your dominant style help this week, and where did it create a limitation?",
  "sort_order": 10,
  "content_status": "prototype",
  "source": "project_notes",
  "requires_client_approval": true,
  "approved_at": null,
  "created_at": "2026-06-07T10:00:00+00:00",
  "updated_at": "2026-06-07T10:00:00+00:00"
}
```

### Training Assignment

```json
{
  "id": 300,
  "assignable_type": "leader",
  "assignable_id": 14,
  "training_module_id": 1,
  "module": {},
  "source_type": "leadership_style",
  "source_id": 3,
  "status": "available",
  "unlock_order": 1,
  "unlocks_at": null,
  "due_at": null,
  "reflections": [],
  "completed_at": null,
  "created_at": "2026-06-07T12:30:00+00:00",
  "updated_at": "2026-06-07T12:30:00+00:00"
}
```

---

## Endpoint: leadership-focus-areas.index

### Summary

List assessment-derived focus areas for the authenticated leader. Focus areas are created when the leader completes the leadership assessment.

### URL

```text
/api/v1/leadership/focus-areas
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
  "message": "Leadership focus areas retrieved.",
  "data": {
    "focus_areas": [
      {
        "id": 50,
        "leader_id": 14,
        "assessment_attempt_id": 22,
        "leadership_trait_id": 2,
        "trait": {
          "id": 2,
          "key": "strategy",
          "name": "Strategy",
          "description": "Ability to prioritize and align action with business direction.",
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null
        },
        "source_style_id": 3,
        "source_style": {
          "id": 3,
          "key": "coaching",
          "name": "Coaching"
        },
        "status": "active",
        "created_at": "2026-06-07T12:10:00+00:00",
        "updated_at": "2026-06-07T12:10:00+00:00"
      }
    ]
  }
}
```

Frontend expectations:

- If the array is empty, show "Complete your leadership assessment first" or "No focus areas yet."
- Do not fabricate focus areas on the frontend.
- Use `focus_area.id` when creating a goal from a focus area.

### Expected Failure Responses

Missing/invalid token, HTTP status: `401`

```json
{
  "message": "Unauthenticated."
}
```

Wrong role, HTTP status: `403`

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

curl -s -X GET "$APP_URL/api/v1/leadership/focus-areas" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-goals.index

### Summary

List leadership development goals for the authenticated leader, including progress summary and updates.

### URL

```text
/api/v1/leadership/goals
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
  "message": "Leadership goals retrieved.",
  "data": {
    "goals": [
      {
        "id": 80,
        "leader_id": 14,
        "source_type": "assessment_focus_area",
        "focus_area_id": 50,
        "focus_area": {
          "id": 50,
          "trait": {
            "id": 2,
            "key": "strategy",
            "name": "Strategy"
          },
          "source_style": {
            "id": 3,
            "key": "coaching",
            "name": "Coaching"
          },
          "status": "active"
        },
        "title": "Build Strategy leadership capability",
        "description": "Create a measurable leadership habit that improves Strategy.",
        "due_period": "Q3 2026",
        "status": "not_started",
        "updates": [],
        "completed_at": null,
        "created_at": "2026-06-07T12:20:00+00:00",
        "updated_at": "2026-06-07T12:20:00+00:00"
      }
    ],
    "progress": {
      "total": 1,
      "completed": 0,
      "percentage": 0,
      "status": "in_progress"
    }
  }
}
```

Goal ordering:

- `in_progress`
- `not_started`
- `paused`
- `complete`
- `archived`

Within status groups, newest goals are first.

### Expected Failure Responses

Wrong role, HTTP status: `403`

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

curl -s -X GET "$APP_URL/api/v1/leadership/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-goals.store

### Summary

Create a leadership development goal. The goal can be linked to an assessment focus area or created as a custom leadership goal.

### URL

```text
/api/v1/leadership/goals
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

- `source_type`: optional, string, one of `assessment_focus_area`, `personal_leadership`, `team_leadership`, `business_leadership`
- `focus_area_id`: optional, integer, must be a focus area owned by the authenticated leader
- `title`: required unless `focus_area_id` is provided, string, max 255
- `description`: optional, string
- `due_period`: optional, string, max 100
- `status`: optional, string, one of `not_started`, `in_progress`, `complete`, `paused`, `archived`

Creating from focus area:

- Send `focus_area_id`.
- Backend sets `source_type` to `assessment_focus_area`.
- If `title` is omitted, backend generates a default title from the trait.
- If `description` is omitted, backend generates a default description from the trait.

Creating a custom goal:

- Send `title`.
- Omit `focus_area_id`.
- Omit `source_type` or send `personal_leadership`.

### Request Body - From Focus Area

```json
{
  "focus_area_id": 50,
  "due_period": "Q3 2026"
}
```

### Request Body - Custom Goal

```json
{
  "source_type": "personal_leadership",
  "title": "Improve weekly coaching conversations",
  "description": "Hold one structured coaching conversation with each direct report every month.",
  "due_period": "Q3 2026",
  "status": "not_started"
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leadership goal created.",
  "data": {
    "goal": {
      "id": 80,
      "leader_id": 14,
      "source_type": "assessment_focus_area",
      "focus_area_id": 50,
      "focus_area": {
        "id": 50,
        "trait": {
          "id": 2,
          "key": "strategy",
          "name": "Strategy"
        }
      },
      "title": "Build Strategy leadership capability",
      "description": "Create a measurable leadership habit that improves Strategy.",
      "due_period": "Q3 2026",
      "status": "not_started",
      "updates": [],
      "completed_at": null,
      "created_at": "2026-06-07T12:20:00+00:00",
      "updated_at": "2026-06-07T12:20:00+00:00"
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
    "title": ["The title field is required when focus area id is not present."]
  }
}
```

Focus area not owned by leader, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "focus_area_id": ["The selected focus area was not found for this leader."]
  }
}
```

Assessment focus-area goal without owned focus area, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "focus_area_id": ["A leader-owned focus area is required for assessment focus area goals."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/leadership/goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "focus_area_id": 50,
    "due_period": "Q3 2026"
  }' | python3 -m json.tool
```

---

## Endpoint: leadership-goals.update

### Summary

Update an owned leadership goal.

### URL

```text
/api/v1/leadership/goals/{goal}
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

- `goal`: required, integer, leadership goal ID owned by authenticated leader

Body JSON:

- `title`: optional, string, max 255
- `description`: optional, nullable string
- `due_period`: optional, nullable string, max 100
- `status`: optional, string, one of `not_started`, `in_progress`, `complete`, `paused`, `archived`

Important:

- If `status` is set to `complete`, backend sets `completed_at`.
- If `status` changes away from `complete`, backend clears `completed_at`.

### Request Body

```json
{
  "title": "Improve weekly coaching conversations",
  "description": "Use one structured coaching prompt in each weekly one-on-one.",
  "due_period": "Q3 2026",
  "status": "in_progress"
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership goal updated.",
  "data": {
    "goal": {
      "id": 80,
      "leader_id": 14,
      "source_type": "personal_leadership",
      "focus_area_id": null,
      "title": "Improve weekly coaching conversations",
      "description": "Use one structured coaching prompt in each weekly one-on-one.",
      "due_period": "Q3 2026",
      "status": "in_progress",
      "updates": [],
      "completed_at": null,
      "created_at": "2026-06-07T12:20:00+00:00",
      "updated_at": "2026-06-07T12:25:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Goal missing or belongs to another leader, HTTP status: `404`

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
  "message": "The given data was invalid.",
  "errors": {
    "status": ["The selected status is invalid."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
GOAL_ID="<goal_id>"

curl -s -X PATCH "$APP_URL/api/v1/leadership/goals/$GOAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "status": "in_progress"
  }' | python3 -m json.tool
```

---

## Endpoint: leadership-goal-updates.store

### Summary

Add a progress note and/or status change to an owned leadership goal.

### URL

```text
/api/v1/leadership/goals/{goal}/updates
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

- `goal`: required, integer, leadership goal ID owned by authenticated leader

Body JSON:

- `note`: required unless `status` is present, string
- `status`: required unless `note` is present, nullable string, one of `not_started`, `in_progress`, `complete`, `paused`, `archived`

Important:

- If `status` is provided, backend also updates the parent goal status.
- Update records use `created_by_type = leader`.

### Request Body

```json
{
  "note": "Completed two coaching conversations this week.",
  "status": "in_progress"
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leadership goal update created.",
  "data": {
    "update": {
      "id": 700,
      "goal_id": 80,
      "note": "Completed two coaching conversations this week.",
      "status": "in_progress",
      "created_by_type": "leader",
      "created_by_id": 14,
      "created_at": "2026-06-07T12:30:00+00:00",
      "updated_at": "2026-06-07T12:30:00+00:00"
    },
    "goal": {
      "id": 80,
      "status": "in_progress",
      "updates": [
        {
          "id": 700,
          "goal_id": 80,
          "note": "Completed two coaching conversations this week.",
          "status": "in_progress",
          "created_by_type": "leader",
          "created_by_id": 14
        }
      ]
    }
  }
}
```

### Expected Failure Responses

Goal missing or belongs to another leader, HTTP status: `404`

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
  "message": "The given data was invalid.",
  "errors": {
    "note": ["The note field is required when status is not present."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
GOAL_ID="<goal_id>"

curl -s -X POST "$APP_URL/api/v1/leadership/goals/$GOAL_ID/updates" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "note": "Completed two coaching conversations this week.",
    "status": "in_progress"
  }' | python3 -m json.tool
```

---

## Endpoint: leadership-training.index

### Summary

Get the authenticated leader's grouped leadership training plan.

### URL

```text
/api/v1/leadership/training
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
  "message": "Leadership training plan retrieved.",
  "data": {
    "training_plan": {
      "assignable_type": "leader",
      "assignable_id": 14,
      "progress": {
        "total": 3,
        "completed": 1,
        "percentage": 33.33,
        "status": "in_progress"
      },
      "groups": [
        {
          "key": "leadership_style",
          "title": "Leadership Style",
          "progress": {
            "total": 1,
            "completed": 0,
            "percentage": 0,
            "status": "in_progress"
          },
          "assignments": [
            {
              "id": 300,
              "assignable_type": "leader",
              "assignable_id": 14,
              "training_module_id": 1,
              "module": {
                "id": 1,
                "key": "leadership-style-awareness",
                "title": "Leadership Style Awareness",
                "category": "leadership_style",
                "audience_type": "leader",
                "content": "Review how your dominant leadership style shows up in daily decisions, meetings, and coaching moments.",
                "prompt_text": "Where did your dominant style help this week, and where did it create a limitation?",
                "sort_order": 10,
                "content_status": "prototype",
                "source": "project_notes",
                "requires_client_approval": true,
                "approved_at": null
              },
              "source_type": "leadership_style",
              "source_id": 3,
              "status": "available",
              "unlock_order": 1,
              "unlocks_at": null,
              "due_at": null,
              "reflections": [],
              "completed_at": null,
              "created_at": "2026-06-07T12:30:00+00:00",
              "updated_at": "2026-06-07T12:30:00+00:00"
            }
          ]
        },
        {
          "key": "focus_areas",
          "title": "Focus Areas",
          "progress": {
            "total": 0,
            "completed": 0,
            "percentage": null,
            "status": "needs_setup"
          },
          "assignments": []
        },
        {
          "key": "leadership_goals",
          "title": "Leadership Goals",
          "progress": {
            "total": 0,
            "completed": 0,
            "percentage": null,
            "status": "needs_setup"
          },
          "assignments": []
        }
      ]
    }
  }
}
```

Frontend expectations:

- Always render groups by `groups[].key`, not by array position.
- Empty plan before generation returns total `0` and group status `needs_setup`.
- Assignment statuses support locked/available/in_progress/complete.
- Locked assignments can be displayed but should not be marked complete until the UI intentionally allows that.

### Expected Failure Responses

Wrong role, HTTP status: `403`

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

curl -s -X GET "$APP_URL/api/v1/leadership/training" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-training.generate-plan

### Summary

Generate or sync concrete leadership training assignments from the latest completed leadership assessment, active focus areas, and open leadership goals.

### URL

```text
/api/v1/leadership/training/generate-plan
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

No request body.

Generation precondition:

- The leader must have a completed leadership assessment result.

Generation behavior:

- Creates leader assignments for the dominant leadership style.
- Creates leader assignments for active assessment focus areas.
- Creates leader assignments for open leadership goals.
- Existing matching assignments are reused; duplicates are not created.
- First module per source is `available`.
- Later modules per source are `locked`.

### Request Body

```json
{}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leadership training plan generated.",
  "data": {
    "created_count": 6,
    "training_plan": {
      "assignable_type": "leader",
      "assignable_id": 14,
      "progress": {
        "total": 6,
        "completed": 0,
        "percentage": 0,
        "status": "in_progress"
      },
      "groups": [
        {
          "key": "leadership_style",
          "title": "Leadership Style",
          "progress": {
            "total": 2,
            "completed": 0,
            "percentage": 0,
            "status": "in_progress"
          },
          "assignments": []
        },
        {
          "key": "focus_areas",
          "title": "Focus Areas",
          "progress": {
            "total": 2,
            "completed": 0,
            "percentage": 0,
            "status": "in_progress"
          },
          "assignments": []
        },
        {
          "key": "leadership_goals",
          "title": "Leadership Goals",
          "progress": {
            "total": 2,
            "completed": 0,
            "percentage": 0,
            "status": "in_progress"
          },
          "assignments": []
        }
      ]
    }
  }
}
```

### Expected Failure Responses

No completed assessment, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "assessment": ["Complete a leadership assessment before generating a training plan."]
  }
}
```

Wrong role, HTTP status: `403`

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

curl -s -X POST "$APP_URL/api/v1/leadership/training/generate-plan" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' | python3 -m json.tool
```

---

## Endpoint: training-modules.index

### Summary

List training modules available to the authenticated user's role. For Phase 4 leader screens, this returns leader and both-audience modules.

### URL

```text
/api/v1/training/modules
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: leader or team member

### Requirements

Query params:

- `category`: optional, string, one of `leadership_style`, `focus_areas`, `leadership_goals`, `career_path`
- `audience_type`: optional, string, one of `leader`, `team_member`, `both`

Important:

- If a leader requests `audience_type=team_member`, backend returns an empty list.
- If a team member requests `audience_type=leader`, backend returns an empty list.
- For Phase 4 leader UI, use `audience_type=leader` or omit it.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Training modules retrieved.",
  "data": {
    "modules": [
      {
        "id": 1,
        "key": "leadership-style-awareness",
        "title": "Leadership Style Awareness",
        "category": "leadership_style",
        "audience_type": "leader",
        "content": "Review how your dominant leadership style shows up in daily decisions, meetings, and coaching moments.",
        "prompt_text": "Where did your dominant style help this week, and where did it create a limitation?",
        "sort_order": 10,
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

### cURL Examples

All leader-available modules:

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/training/modules" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Only leadership-goal modules:

```bash
curl -s -X GET "$APP_URL/api/v1/training/modules?category=leadership_goals" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: training-assignments.update

### Summary

Update a training assignment owned by the authenticated user.

### URL

```text
/api/v1/training/assignments/{assignment}
```

### Method

```text
PATCH
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: leader or team member

### Requirements

Path params:

- `assignment`: required, integer, owned training assignment ID

Body JSON:

- `status`: optional, string, one of `locked`, `available`, `in_progress`, `complete`
- `due_at`: optional, nullable date

Important:

- For Phase 4 leader UI, only update assignments from `GET /api/v1/leadership/training`.
- If `status` is set to `complete`, backend sets `completed_at`.
- If `status` changes away from `complete`, backend clears `completed_at`.
- Assignment ownership is enforced by `assignable_type` and `assignable_id`.

### Request Body

```json
{
  "status": "in_progress",
  "due_at": "2026-08-01"
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Training assignment updated.",
  "data": {
    "assignment": {
      "id": 300,
      "assignable_type": "leader",
      "assignable_id": 14,
      "training_module_id": 1,
      "module": {
        "id": 1,
        "key": "leadership-style-awareness",
        "title": "Leadership Style Awareness",
        "category": "leadership_style",
        "audience_type": "leader"
      },
      "source_type": "leadership_style",
      "source_id": 3,
      "status": "in_progress",
      "unlock_order": 1,
      "unlocks_at": null,
      "due_at": "2026-08-01T00:00:00+00:00",
      "reflections": [],
      "completed_at": null,
      "created_at": "2026-06-07T12:30:00+00:00",
      "updated_at": "2026-06-07T12:35:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Assignment missing or not owned by authenticated user, HTTP status: `404`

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
  "message": "The given data was invalid.",
  "errors": {
    "status": ["The selected status is invalid."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
ASSIGNMENT_ID="<assignment_id>"

curl -s -X PATCH "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "status": "in_progress",
    "due_at": "2026-08-01"
  }' | python3 -m json.tool
```

---

## Endpoint: training-assignment-reflections.store

### Summary

Add a reflection note to an owned training assignment.

### URL

```text
/api/v1/training/assignments/{assignment}/reflections
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Role: leader or team member

### Requirements

Path params:

- `assignment`: required, integer, owned training assignment ID

Body JSON:

- `reflection`: required, string

### Request Body

```json
{
  "reflection": "I noticed that asking one more question before giving advice helped the team member own the next step."
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Training reflection created.",
  "data": {
    "reflection": {
      "id": 900,
      "assignment_id": 300,
      "user_id": 14,
      "reflection": "I noticed that asking one more question before giving advice helped the team member own the next step.",
      "created_at": "2026-06-07T12:40:00+00:00",
      "updated_at": "2026-06-07T12:40:00+00:00"
    },
    "assignment": {
      "id": 300,
      "assignable_type": "leader",
      "assignable_id": 14,
      "training_module_id": 1,
      "status": "in_progress",
      "reflections": [
        {
          "id": 900,
          "assignment_id": 300,
          "user_id": 14,
          "reflection": "I noticed that asking one more question before giving advice helped the team member own the next step.",
          "created_at": "2026-06-07T12:40:00+00:00",
          "updated_at": "2026-06-07T12:40:00+00:00"
        }
      ]
    }
  }
}
```

### Expected Failure Responses

Assignment missing or not owned by authenticated user, HTTP status: `404`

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
  "message": "The given data was invalid.",
  "errors": {
    "reflection": ["The reflection field is required."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"
ASSIGNMENT_ID="<assignment_id>"

curl -s -X POST "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID/reflections" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "reflection": "I noticed that asking one more question before giving advice helped the team member own the next step."
  }' | python3 -m json.tool
```

---

## Recommended Frontend Flow

### Focus Area To Goal Flow

1. Confirm the leader has a completed assessment result.
2. `GET /api/v1/leadership/focus-areas`
3. Display active focus areas.
4. When the user chooses one, call `POST /api/v1/leadership/goals` with `focus_area_id`.
5. Refresh `GET /api/v1/leadership/goals`.
6. If this is onboarding Step 4, call `POST /api/v1/onboarding/complete-step` with `step_key: "goals"` only after goal setup is actually complete.

### Custom Goal Flow

1. `POST /api/v1/leadership/goals` with `title`, optional `description`, optional `due_period`.
2. Use `source_type: "personal_leadership"` or omit `source_type`.
3. Refresh goals list.

### Training Plan Flow

1. `GET /api/v1/leadership/training`
2. If `progress.status = needs_setup`, show a generate CTA.
3. `POST /api/v1/leadership/training/generate-plan`
4. Render returned grouped `training_plan`.
5. Let user update assignment status through `PATCH /api/v1/training/assignments/{assignment}`.
6. Let user submit reflections through `POST /api/v1/training/assignments/{assignment}/reflections`.
7. If this is onboarding Step 5, call `POST /api/v1/onboarding/complete-step` with `step_key: "training"` only after the training step is actually complete.

---

## Full cURL Smoke Test

This assumes the leader already completed Phase 3 assessment. If not, run the Phase 3 smoke test first.

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<leader_token>"

curl -s -X GET "$APP_URL/api/v1/leadership/focus-areas" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" > /tmp/phase4-focus.json

FOCUS_AREA_ID=$(python3 - <<'PY'
import json
data = json.load(open("/tmp/phase4-focus.json"))
items = data["data"]["focus_areas"]
print(items[0]["id"] if items else "")
PY
)

if [ -n "$FOCUS_AREA_ID" ]; then
  GOAL_ID=$(curl -s -X POST "$APP_URL/api/v1/leadership/goals" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d "{\"focus_area_id\":$FOCUS_AREA_ID,\"due_period\":\"Q3 2026\"}" \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["goal"]["id"])')
else
  GOAL_ID=$(curl -s -X POST "$APP_URL/api/v1/leadership/goals" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d '{"source_type":"personal_leadership","title":"Improve coaching conversations","status":"not_started"}' \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["goal"]["id"])')
fi

curl -s -X POST "$APP_URL/api/v1/leadership/goals/$GOAL_ID/updates" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"note":"Started the first leadership habit.","status":"in_progress"}' | python3 -m json.tool

curl -s -X POST "$APP_URL/api/v1/leadership/training/generate-plan" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' > /tmp/phase4-training.json

cat /tmp/phase4-training.json | python3 -m json.tool

ASSIGNMENT_ID=$(python3 - <<'PY'
import json
data = json.load(open("/tmp/phase4-training.json"))
groups = data["data"]["training_plan"]["groups"]
assignments = [a for g in groups for a in g["assignments"]]
print(assignments[0]["id"] if assignments else "")
PY
)

if [ -n "$ASSIGNMENT_ID" ]; then
  curl -s -X PATCH "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d '{"status":"in_progress"}' | python3 -m json.tool

  curl -s -X POST "$APP_URL/api/v1/training/assignments/$ASSIGNMENT_ID/reflections" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json" \
    -d '{"reflection":"I practiced one leadership behavior from this module today."}' | python3 -m json.tool
fi
```

Expected smoke-test result:

- Focus areas are available if Phase 3 assessment is complete.
- Goal creation returns `201`.
- Goal update returns `201`.
- Training generation returns `201`.
- Training plan groups include:
  - `leadership_style`
  - `focus_areas`
  - `leadership_goals`
- Assignment update returns `200`.
- Reflection creation returns `201`.

---

## Phase 4 Frontend Acceptance Checklist

Technical checks:

- `GET /leadership/focus-areas` loads assessment-derived focus areas.
- `POST /leadership/goals` creates a custom goal.
- `POST /leadership/goals` with `focus_area_id` creates an assessment-focus-area goal.
- `GET /leadership/goals` returns goals plus progress.
- `PATCH /leadership/goals/{goal}` updates status and fields.
- `POST /leadership/goals/{goal}/updates` adds progress note/status update.
- `GET /leadership/training` returns grouped training plan.
- `POST /leadership/training/generate-plan` creates/syncs assignments.
- `PATCH /training/assignments/{assignment}` updates assignment progress.
- `POST /training/assignments/{assignment}/reflections` saves a reflection.
- `422`, `403`, and `404` states are handled.

Concept checks:

- Focus areas can become leadership goals.
- Goals remain leadership development goals, not business plan objectives.
- Goal source is correct:
  - focus-area goals use `assessment_focus_area`
  - custom goals use `personal_leadership` unless explicitly different
- Training is grouped by Leadership Style, Focus Areas, and Leadership Goals.
- Leader training does not show team member career-path modules.
- Team member assignments do not appear in leader training.
- Business plan objectives do not appear as leadership goals.

