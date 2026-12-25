# Phase 3 API Documentation - Leadership Assessment

## Scope

Phase 3 implements the Revision 2 leadership assessment flow for the main web app:

- Assessment intro
- 21-question assessment UI
- Draft attempt creation
- Draft answer saving
- Assessment completion/scoring
- Latest result page
- Dominant style
- Style scores
- Core traits
- Blind spots
- Focus areas

Use this API base URL:

```text
https://api.2pmsuite.com
```

Phase 3 assumes Phase 1 auth is complete and a bearer token is available.

## Phase 3 Endpoints

```text
GET   /api/v1/leadership/styles
GET   /api/v1/leadership/assessment
POST  /api/v1/leadership/assessment/attempts
GET   /api/v1/leadership/assessment/attempts/{attempt}
PATCH /api/v1/leadership/assessment/attempts/{attempt}
POST  /api/v1/leadership/assessment/attempts/{attempt}/complete
GET   /api/v1/leadership/assessment/result
```

## Auth Requirements

All Phase 3 endpoints are protected.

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

All Phase 3 endpoints are leader-only.

Allowed:

```text
role = leader
```

Not allowed:

```text
role = team_member
```

If a team member calls a leader-only Phase 3 endpoint, the API returns:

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
- On `404`, show a missing assessment/result state.
- On `422`, show field errors from `errors`.

## Product Rules

Do not build the old current-style / desired-style flow.

The correct Phase 3 concept is:

- Fetch one active assessment version.
- Render 21 rating questions.
- Each question is answered from `1` to `5`.
- Start an attempt before saving answers.
- Save answers against the draft attempt.
- Complete the attempt only after all 21 questions are answered.
- Completion returns dominant style, scores, traits, blind spots, and focus areas.
- Retaking the assessment creates a new attempt and keeps old history.

Important frontend rule:

- Use `question_id`, not `questionId`, in new frontend code.
- Backend accepts `questionId` as a fallback, but snake_case is the API contract.

---

## Shared Data Shapes

### Leadership Style

```json
{
  "id": 3,
  "key": "coaching",
  "name": "Coaching",
  "short_definition": "Develops people through feedback, reflection, and growth conversations.",
  "strengths": ["Development", "Emotional Intelligence", "Communication"],
  "risks": ["May spend too much time developing and too little time prioritizing"],
  "best_used_when": "The team needs capability building, feedback habits, and ownership.",
  "core_traits": [],
  "blind_spots": [],
  "content_status": "prototype",
  "source": "project_notes",
  "requires_client_approval": true,
  "approved_at": null
}
```

### Assessment Question

```json
{
  "id": 7,
  "version_id": 1,
  "leadership_style_id": 3,
  "leadership_trait_id": 4,
  "style": {
    "id": 3,
    "key": "coaching",
    "name": "Coaching"
  },
  "trait": {
    "id": 4,
    "key": "development",
    "name": "Development"
  },
  "question_text": "I use feedback and reflection to help people improve over time.",
  "answer_type": "rating",
  "min_value": 1,
  "max_value": 5,
  "sort_order": 7,
  "content_status": "prototype",
  "source": "project_notes",
  "requires_client_approval": true,
  "approved_at": null
}
```

### Assessment Attempt

```json
{
  "id": 22,
  "leader_id": 14,
  "version_id": 1,
  "status": "draft",
  "dominant_style_id": null,
  "dominant_style": null,
  "secondary_style_ids": [],
  "scores": [],
  "style_scores": [],
  "core_traits": [],
  "blind_spots": [],
  "focus_areas": [],
  "answers": [
    {
      "id": 101,
      "question_id": 7,
      "value": 5
    }
  ],
  "result_summary": null,
  "started_at": "2026-06-07T12:00:00+00:00",
  "completed_at": null,
  "created_at": "2026-06-07T12:00:00+00:00",
  "updated_at": "2026-06-07T12:05:00+00:00"
}
```

Attempt statuses:

```text
draft
completed
archived
```

---

## Endpoint: leadership-styles.index

### Summary

List leadership styles and their Angie-editable/prototype metadata. Use this for explanations, result display, legends, or style reference content.

### URL

```text
/api/v1/leadership/styles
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
  "message": "Leadership styles retrieved.",
  "data": {
    "styles": [
      {
        "id": 1,
        "key": "visionary",
        "name": "Visionary",
        "short_definition": "Sets a clear direction and rallies people around a future state.",
        "strengths": ["Vision", "Communication", "Visibility"],
        "risks": ["May move too far ahead of the team", "May underinvest in individual development"],
        "best_used_when": "The business needs alignment, direction, and momentum around a larger goal.",
        "core_traits": [],
        "blind_spots": [],
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null
      }
    ]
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

curl -s -X GET "$APP_URL/api/v1/leadership/styles" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-assessment.show

### Summary

Get the active leadership assessment version and its 21 questions.

### URL

```text
/api/v1/leadership/assessment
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
  "message": "Leadership assessment retrieved.",
  "data": {
    "assessment": {
      "id": 1,
      "name": "Prototype Leadership Assessment",
      "version": 1,
      "status": "active",
      "published_at": "2026-06-07T10:00:00+00:00",
      "questions": [
        {
          "id": 1,
          "version_id": 1,
          "leadership_style_id": 1,
          "leadership_trait_id": 1,
          "style": {
            "id": 1,
            "key": "visionary",
            "name": "Visionary",
            "short_definition": "Sets a clear direction and rallies people around a future state.",
            "strengths": ["Vision", "Communication", "Visibility"],
            "risks": ["May move too far ahead of the team", "May underinvest in individual development"],
            "best_used_when": "The business needs alignment, direction, and momentum around a larger goal.",
            "content_status": "prototype",
            "source": "project_notes",
            "requires_client_approval": true,
            "approved_at": null
          },
          "trait": {
            "id": 1,
            "key": "vision",
            "name": "Vision",
            "description": "Ability to define and communicate direction.",
            "content_status": "prototype",
            "source": "project_notes",
            "requires_client_approval": true,
            "approved_at": null
          },
          "question_text": "I regularly connect daily work to a clear future direction for the business.",
          "answer_type": "rating",
          "min_value": 1,
          "max_value": 5,
          "sort_order": 1,
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null
        }
      ]
    }
  }
}
```

Frontend expectations:

- `assessment.questions.length` should be `21`.
- Sort questions by `sort_order`.
- Render values from `min_value` to `max_value`.
- Do not hardcode current-style or desired-style fields.
- Treat `content_status = prototype` and `requires_client_approval = true` as metadata, not as a reason to hide content.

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

No active assessment, HTTP status: `404`

```json
{
  "success": false,
  "message": "No active leadership assessment found."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/leadership/assessment" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-assessment-attempts.store

### Summary

Start a draft assessment attempt for the authenticated leader. Optional initial answers can be submitted in the same request.

### URL

```text
/api/v1/leadership/assessment/attempts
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

- `answers`: optional, array
- `answers.*.question_id`: required when `answers` is present, integer, must exist in `leadership_assessment_questions`
- `answers.*.value`: required when `answers` is present, integer, min `1`, max `5`

Frontend rule:

- For a clean UX, create the attempt when the user starts the assessment.
- Store returned `attempt.id` in assessment state.
- Use `PATCH` to save or autosave later answer changes.

### Request Body

Start an empty draft:

```json
{}
```

Start draft with initial answers:

```json
{
  "answers": [
    {
      "question_id": 1,
      "value": 4
    },
    {
      "question_id": 2,
      "value": 5
    }
  ]
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Leadership assessment attempt started.",
  "data": {
    "attempt": {
      "id": 22,
      "leader_id": 14,
      "version_id": 1,
      "version": {
        "id": 1,
        "name": "Prototype Leadership Assessment",
        "version": 1,
        "status": "active",
        "published_at": "2026-06-07T10:00:00+00:00"
      },
      "status": "draft",
      "dominant_style_id": null,
      "dominant_style": null,
      "secondary_style_ids": [],
      "scores": [],
      "style_scores": [],
      "core_traits": [],
      "blind_spots": [],
      "focus_areas": [],
      "answers": [
        {
          "id": 101,
          "question_id": 1,
          "value": 4
        }
      ],
      "result_summary": null,
      "started_at": "2026-06-07T12:00:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-07T12:00:00+00:00",
      "updated_at": "2026-06-07T12:00:00+00:00"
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
    "answers.0.value": ["The answers.0.value field must be between 1 and 5."]
  }
}
```

No active assessment, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "assessment": ["No active leadership assessment is available."]
  }
}
```

Question from another version, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "answers": ["Question does not belong to this assessment attempt version."]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/leadership/assessment/attempts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{}' | python3 -m json.tool
```

---

## Endpoint: leadership-assessment-attempts.show

### Summary

Get one assessment attempt owned by the authenticated leader.

### URL

```text
/api/v1/leadership/assessment/attempts/{attempt}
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

- `attempt`: required, integer, assessment attempt ID owned by authenticated leader

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership assessment attempt retrieved.",
  "data": {
    "attempt": {
      "id": 22,
      "leader_id": 14,
      "version_id": 1,
      "status": "draft",
      "dominant_style_id": null,
      "dominant_style": null,
      "secondary_style_ids": [],
      "scores": [],
      "style_scores": [],
      "core_traits": [],
      "blind_spots": [],
      "focus_areas": [],
      "answers": [
        {
          "id": 101,
          "question_id": 1,
          "value": 4
        }
      ],
      "result_summary": null,
      "started_at": "2026-06-07T12:00:00+00:00",
      "completed_at": null,
      "created_at": "2026-06-07T12:00:00+00:00",
      "updated_at": "2026-06-07T12:05:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Attempt missing or belongs to another leader, HTTP status: `404`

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
ATTEMPT_ID="<attempt_id>"

curl -s -X GET "$APP_URL/api/v1/leadership/assessment/attempts/$ATTEMPT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-assessment-attempts.update

### Summary

Save answers for a draft assessment attempt. Existing answers for the same question are updated, not duplicated.

### URL

```text
/api/v1/leadership/assessment/attempts/{attempt}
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

- `attempt`: required, integer, draft assessment attempt ID owned by authenticated leader

Body JSON:

- `answers`: required, array, min 1 item
- `answers.*.question_id`: required, integer, must exist in `leadership_assessment_questions`
- `answers.*.value`: required, integer, min `1`, max `5`

Important:

- Only `draft` attempts can be updated.
- A completed attempt cannot be changed.
- The question must belong to the attempt's assessment version.

### Request Body

```json
{
  "answers": [
    {
      "question_id": 1,
      "value": 4
    },
    {
      "question_id": 2,
      "value": 5
    },
    {
      "question_id": 3,
      "value": 3
    }
  ]
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership assessment attempt updated.",
  "data": {
    "attempt": {
      "id": 22,
      "leader_id": 14,
      "version_id": 1,
      "status": "draft",
      "answers": [
        {
          "id": 101,
          "question_id": 1,
          "value": 4
        },
        {
          "id": 102,
          "question_id": 2,
          "value": 5
        },
        {
          "id": 103,
          "question_id": 3,
          "value": 3
        }
      ],
      "completed_at": null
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
    "answers": ["The answers field is required."]
  }
}
```

Completed attempt update attempt, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "attempt": ["Only draft assessment attempts can be updated."]
  }
}
```

Attempt missing or belongs to another leader, HTTP status: `404`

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
ATTEMPT_ID="<attempt_id>"

curl -s -X PATCH "$APP_URL/api/v1/leadership/assessment/attempts/$ATTEMPT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "answers": [
      { "question_id": 1, "value": 4 },
      { "question_id": 2, "value": 5 }
    ]
  }' | python3 -m json.tool
```

---

## Endpoint: leadership-assessment-attempts.complete

### Summary

Complete and score a draft assessment attempt. The backend calculates dominant style, secondary styles, style scores, core traits, blind spots, and focus areas.

### URL

```text
/api/v1/leadership/assessment/attempts/{attempt}/complete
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

- `attempt`: required, integer, draft assessment attempt ID owned by authenticated leader

No request body.

Completion requirements:

- Attempt must have status `draft`.
- Every question from the attempt's assessment version must have an answer.
- Each answer must be between the question's `min_value` and `max_value`.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Leadership assessment completed.",
  "data": {
    "attempt": {
      "id": 22,
      "leader_id": 14,
      "version_id": 1,
      "status": "completed",
      "dominant_style_id": 3,
      "dominant_style": {
        "id": 3,
        "key": "coaching",
        "name": "Coaching",
        "short_definition": "Develops people through feedback, reflection, and growth conversations.",
        "strengths": ["Development", "Emotional Intelligence", "Communication"],
        "risks": ["May spend too much time developing and too little time prioritizing"],
        "best_used_when": "The team needs capability building, feedback habits, and ownership.",
        "content_status": "prototype",
        "source": "project_notes",
        "requires_client_approval": true,
        "approved_at": null
      },
      "secondary_style_ids": [],
      "scores": {
        "coaching": {
          "leadership_style_id": 3,
          "style_name": "Coaching",
          "score": 15,
          "normalized_score": 100,
          "rank": 1
        },
        "visionary": {
          "leadership_style_id": 1,
          "style_name": "Visionary",
          "score": 3,
          "normalized_score": 20,
          "rank": 2
        }
      },
      "style_scores": [
        {
          "id": 200,
          "attempt_id": 22,
          "leadership_style_id": 3,
          "style": {
            "id": 3,
            "key": "coaching",
            "name": "Coaching"
          },
          "score": 15,
          "normalized_score": 100,
          "rank": 1
        }
      ],
      "core_traits": [
        {
          "id": 4,
          "key": "development",
          "name": "Development",
          "description": "Ability to grow team capability through feedback, clarity, and support.",
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null
        }
      ],
      "blind_spots": [
        {
          "id": 2,
          "key": "strategy",
          "name": "Strategy",
          "description": "Ability to prioritize and align action with business direction.",
          "content_status": "prototype",
          "source": "project_notes",
          "requires_client_approval": true,
          "approved_at": null
        }
      ],
      "focus_areas": [
        {
          "id": 50,
          "leader_id": 14,
          "assessment_attempt_id": 22,
          "leadership_trait_id": 2,
          "trait": {
            "id": 2,
            "key": "strategy",
            "name": "Strategy"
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
      ],
      "answers": [
        {
          "id": 101,
          "question_id": 1,
          "value": 4
        }
      ],
      "result_summary": "Your dominant leadership style is Coaching. Prototype scoring identified focus areas from this style's blind spots.",
      "started_at": "2026-06-07T12:00:00+00:00",
      "completed_at": "2026-06-07T12:10:00+00:00",
      "created_at": "2026-06-07T12:00:00+00:00",
      "updated_at": "2026-06-07T12:10:00+00:00"
    }
  }
}
```

Frontend expectations:

- Use `dominant_style` for the main result card.
- Use `style_scores`, sorted by `rank`, for score breakdown.
- Use `core_traits` for strengths/leadership assets.
- Use `blind_spots` and `focus_areas` for development recommendations.
- Expect `style_scores.length` to be `7` after completion.
- The `scores` object is a snapshot keyed by style key; `style_scores` is the queryable row list.

### Expected Failure Responses

Missing answers, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "answers": ["All assessment questions must be answered before completion."],
    "missing_question_ids": [4, 5, 6]
  }
}
```

Completed attempt completion attempt, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "attempt": ["Only draft assessment attempts can be completed."]
  }
}
```

Attempt missing or belongs to another leader, HTTP status: `404`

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
ATTEMPT_ID="<attempt_id>"

curl -s -X POST "$APP_URL/api/v1/leadership/assessment/attempts/$ATTEMPT_ID/complete" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: leadership-assessment.result

### Summary

Get the latest completed leadership assessment result for the authenticated leader.

### URL

```text
/api/v1/leadership/assessment/result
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
  "message": "Leadership assessment result retrieved.",
  "data": {
    "result": {
      "id": 22,
      "leader_id": 14,
      "version_id": 1,
      "status": "completed",
      "dominant_style_id": 3,
      "dominant_style": {
        "id": 3,
        "key": "coaching",
        "name": "Coaching"
      },
      "secondary_style_ids": [],
      "scores": {
        "coaching": {
          "leadership_style_id": 3,
          "style_name": "Coaching",
          "score": 15,
          "normalized_score": 100,
          "rank": 1
        }
      },
      "style_scores": [
        {
          "id": 200,
          "attempt_id": 22,
          "leadership_style_id": 3,
          "score": 15,
          "normalized_score": 100,
          "rank": 1
        }
      ],
      "core_traits": [],
      "blind_spots": [],
      "focus_areas": [],
      "answers": [],
      "result_summary": "Your dominant leadership style is Coaching. Prototype scoring identified focus areas from this style's blind spots.",
      "started_at": "2026-06-07T12:00:00+00:00",
      "completed_at": "2026-06-07T12:10:00+00:00",
      "created_at": "2026-06-07T12:00:00+00:00",
      "updated_at": "2026-06-07T12:10:00+00:00"
    }
  }
}
```

Frontend expectations:

- If this returns `404`, show a "Take assessment" empty state.
- If this returns `200`, show the latest completed result.
- A draft retake should not replace this result until it is completed.

### Expected Failure Responses

No completed result, HTTP status: `404`

```json
{
  "success": false,
  "message": "No completed leadership assessment found."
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

curl -s -X GET "$APP_URL/api/v1/leadership/assessment/result" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Recommended Frontend Flow

### New Assessment Flow

1. `GET /api/v1/leadership/assessment`
2. Render intro and 21 questions sorted by `sort_order`.
3. `POST /api/v1/leadership/assessment/attempts` when the user starts.
4. Keep `attempt.id` in state.
5. Save answers with `PATCH /api/v1/leadership/assessment/attempts/{attempt}`.
6. Once all 21 answers are present, call `POST /api/v1/leadership/assessment/attempts/{attempt}/complete`.
7. Navigate to result page using returned `data.attempt`.
8. Result page can refresh with `GET /api/v1/leadership/assessment/result`.

### Existing User Result Flow

1. On result/overview page, call `GET /api/v1/leadership/assessment/result`.
2. If `200`, display latest completed result.
3. If `404`, show "Take assessment".

### Retake Flow

1. Create a new attempt with `POST /api/v1/leadership/assessment/attempts`.
2. Save and complete the new draft.
3. Do not delete or overwrite old completed attempts on the frontend.
4. After completing the retake, `GET /api/v1/leadership/assessment/result` returns the newest completed attempt.

---

## Full cURL Smoke Test

This smoke test registers a new leader, fetches the assessment, creates an attempt, answers all questions, completes it, and fetches the latest result.

```bash
export APP_URL="https://api.2pmsuite.com"
export EMAIL="phase3-test-$(date +%s)@example.com"
export PASSWORD="password123"

TOKEN=$(curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"name\":\"Phase 3 Test Leader\",
    \"email\":\"$EMAIL\",
    \"password\":\"$PASSWORD\",
    \"password_confirmation\":\"$PASSWORD\",
    \"role\":\"leader\",
    \"business_name\":\"Phase 3 Test Co\",
    \"title\":\"Founder\"
  }" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["token"])')

curl -s -X GET "$APP_URL/api/v1/leadership/assessment" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" > /tmp/phase3-assessment.json

python3 - <<'PY'
import json
assessment = json.load(open("/tmp/phase3-assessment.json"))["data"]["assessment"]
questions = sorted(assessment["questions"], key=lambda q: q["sort_order"])
answers = [{"question_id": q["id"], "value": 5 if q["style"]["key"] == "coaching" else 1} for q in questions]
json.dump({"answers": answers}, open("/tmp/phase3-answers.json", "w"))
print("questions=", len(questions))
PY

ATTEMPT_ID=$(curl -s -X POST "$APP_URL/api/v1/leadership/assessment/attempts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d @/tmp/phase3-answers.json | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["attempt"]["id"])')

curl -s -X POST "$APP_URL/api/v1/leadership/assessment/attempts/$ATTEMPT_ID/complete" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool

curl -s -X GET "$APP_URL/api/v1/leadership/assessment/result" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

Expected smoke-test result:

- Assessment question count is `21`.
- Completed attempt status is `completed`.
- `dominant_style.key` is usually `coaching` with the example scoring payload above.
- `style_scores` has `7` rows.
- `core_traits` is not empty.
- `blind_spots` is not empty.
- `focus_areas` is not empty.

---

## Phase 3 Frontend Acceptance Checklist

Technical checks:

- `GET /leadership/assessment` loads with 21 questions.
- `POST /attempts` returns `201` and an attempt ID.
- `PATCH /attempts/{attempt}` saves draft answers.
- `POST /attempts/{attempt}/complete` returns scored result.
- `GET /leadership/assessment/result` returns latest completed result.
- `422` validation errors are shown clearly.
- `404` result state shows "Take assessment" or equivalent empty state.
- `403` is handled for non-leader roles.

Concept checks:

- The UI does not ask for current style or desired style.
- Questions are shown as rating questions from 1 to 5.
- The result page shows dominant style, style scores, core traits, blind spots, and focus areas.
- The result page explains coaching meaning, not only raw numbers.
- Retaking the assessment creates a new attempt and does not erase previous completed history.
- Draft attempts do not replace the latest completed result until completed.

