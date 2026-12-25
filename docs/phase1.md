# Phase 1 API Documentation - Auth And Main Page Shell

## Scope

Phase 1 is authentication only. The authenticated main page is design-only in this phase.

Use this API base URL:

```text
https://api.2pmsuite.com
```

Do not use the old API domain in new frontend code:

```text
https://api.elevate.turbox.dev
```

Frontend website domain remains:

```text
https://2pmsuite.com
```

## Phase 1 Endpoints

```text
POST /api/v1/login
POST /api/v1/register
POST /api/v1/forgot-password
POST /api/v1/reset-password
GET  /api/v1/me
POST /api/v1/logout
```

## Global Response Envelope

Every API response uses one of these shapes:

```json
{
  "success": true,
  "message": "Human-readable message.",
  "data": {}
}
```

```json
{
  "success": false,
  "message": "Human-readable error.",
  "errors": {}
}
```

Frontend rule:

- Check `success`, not only HTTP status.
- On `401`, clear the stored token and return the user to login.
- On `422`, display field-level validation errors from `errors`.

## Auth Token Handling

Login and register return a Sanctum bearer token:

```json
{
  "token": "1|example-token"
}
```

Protected requests must include:

```text
Authorization: Bearer <token>
```

Recommended frontend behavior:

- Store token after successful login/register.
- Call `GET /api/v1/me` after token restore or app boot.
- Remove token after logout or unauthenticated response.

## Required Headers

For every request:

```text
Accept: application/json
```

For requests with a JSON body:

```text
Content-Type: application/json
```

For protected routes:

```text
Authorization: Bearer <token>
```

---

## Endpoint: login

### Summary

Authenticate an existing user with email/password and return a bearer token.

### URL

```text
/api/v1/login
```

### Method

```text
POST
```

### Authentication

- Requires token: no

### Requirements

Body JSON:

- `email`: required, email, max 255
- `password`: required, string

### Request Body

```json
{
  "email": "leader@example.com",
  "password": "Password123!"
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "1|example-token",
    "user": {
      "id": 1,
      "name": "Jane Leader",
      "email": "leader@example.com",
      "role": "leader",
      "phone": null,
      "is_active": true,
      "email_verified_at": null,
      "last_login_at": "2026-06-07T10:15:00+00:00",
      "created_at": "2026-06-07T10:00:00+00:00",
      "updated_at": "2026-06-07T10:15:00+00:00"
    }
  }
}
```

### Expected Failure Responses

Invalid credentials, HTTP status: `401`

```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": [
      "Email address is required."
    ],
    "password": [
      "Password is required."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"

curl -s -X POST "$APP_URL/api/v1/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"leader@example.com","password":"Password123!"}' | python3 -m json.tool
```

---

## Endpoint: register

### Summary

Register a new user. For Phase 1, use this for new leader registration and let the user land on the authenticated main page.

### URL

```text
/api/v1/register
```

### Method

```text
POST
```

### Authentication

- Requires token: no

### Requirements

Body JSON:

- `name`: required, string, max 255
- `email`: required, email, max 255, unique
- `password`: required, string, min 8, must match `password_confirmation`
- `password_confirmation`: required, string
- `role`: optional, string, allowed `leader` or `team_member`
- `phone`: optional, string, max 50
- `business_name`: optional, string, max 255
- `title`: optional, string, max 255
- `location`: optional, string, max 255
- `website`: optional, string, max 255
- `invite_token`: optional, string

Phase 1 frontend rule:

- For normal signup, send `role: "leader"` or omit `role`.
- Do not use `team_member` or `invite_token` in Phase 1. Team member invite registration belongs to Phase 7.
- Use `business_name`, not `businessName`, in new frontend code. The backend accepts both, but snake_case is the API contract.

### Request Body

```json
{
  "name": "Jane Leader",
  "email": "leader@example.com",
  "password": "Password123!",
  "password_confirmation": "Password123!",
  "role": "leader",
  "phone": "+15550100",
  "business_name": "Jane Coaching"
}
```

### Expected Success Response

HTTP status: `201`

```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "1|example-token",
    "user": {
      "id": 1,
      "name": "Jane Leader",
      "email": "leader@example.com",
      "role": "leader",
      "phone": "+15550100",
      "is_active": true,
      "email_verified_at": null,
      "last_login_at": null,
      "created_at": "2026-06-07T10:00:00+00:00",
      "updated_at": "2026-06-07T10:00:00+00:00"
    },
    "member": null
  }
}
```

Backend side effect:

- Leader context is created automatically.
- Onboarding progress is created automatically.
- The frontend does not need to call onboarding/profile APIs in Phase 1.

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": [
      "This email address is already registered."
    ],
    "password": [
      "Password confirmation does not match."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"

curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "name": "Jane Leader",
    "email": "leader@example.com",
    "password": "Password123!",
    "password_confirmation": "Password123!",
    "role": "leader",
    "phone": "+15550100",
    "business_name": "Jane Coaching"
  }' | python3 -m json.tool
```

---

## Endpoint: forgot-password

### Summary

Request a password reset email for a user account.

### URL

```text
/api/v1/forgot-password
```

### Method

```text
POST
```

### Authentication

- Requires token: no

### Requirements

Body JSON:

- `email`: required, email

### Request Body

```json
{
  "email": "leader@example.com"
}
```

### Expected Success Response

HTTP status: `200`

The endpoint intentionally returns the same success message whether the email exists or not.

```json
{
  "success": true,
  "message": "If that email exists, a password reset link has been sent."
}
```

Email reset link format:

```text
https://2pmsuite.com/reset-password?token={token}&email={email}
```

Frontend route required for Phase 1:

```text
/reset-password
```

Read `token` and `email` from query params and submit them to `POST /api/v1/reset-password`.

### Expected Failure Responses

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "email": [
      "The email field is required."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"

curl -s -X POST "$APP_URL/api/v1/forgot-password" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"leader@example.com"}' | python3 -m json.tool
```

---

## Endpoint: reset-password

### Summary

Reset a user password using the token and email from the reset email link.

### URL

```text
/api/v1/reset-password
```

### Method

```text
POST
```

### Authentication

- Requires token: no

### Requirements

Body JSON:

- `email`: required, email
- `token`: required, string
- `password`: required, string, min 8, must match `password_confirmation`
- `password_confirmation`: required, string

### Request Body

```json
{
  "email": "leader@example.com",
  "token": "reset-token-from-url",
  "password": "NewPassword123!",
  "password_confirmation": "NewPassword123!"
}
```

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Password has been reset."
}
```

Recommended frontend behavior:

- After success, redirect to login.
- Do not auto-login after reset unless explicitly added later.

### Expected Failure Responses

Invalid/expired token, HTTP status: `422`

```json
{
  "success": false,
  "message": "Invalid or expired password reset token.",
  "errors": {
    "token": [
      "This password reset token is invalid."
    ]
  }
}
```

Validation error, HTTP status: `422`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "password": [
      "The password field confirmation does not match."
    ]
  }
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"

curl -s -X POST "$APP_URL/api/v1/reset-password" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "leader@example.com",
    "token": "reset-token-from-url",
    "password": "NewPassword123!",
    "password_confirmation": "NewPassword123!"
  }' | python3 -m json.tool
```

---

## Endpoint: me

### Summary

Return the authenticated user for token restore, route guarding, and role checks.

### URL

```text
/api/v1/me
```

### Method

```text
GET
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Header: `Authorization: Bearer <token>`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Jane Leader",
      "email": "leader@example.com",
      "role": "leader",
      "phone": "+15550100",
      "is_active": true,
      "email_verified_at": null,
      "last_login_at": "2026-06-07T10:15:00+00:00",
      "created_at": "2026-06-07T10:00:00+00:00",
      "updated_at": "2026-06-07T10:15:00+00:00"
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

Frontend rule:

- Treat this as logged out.
- Clear local token.
- Redirect to login.

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X GET "$APP_URL/api/v1/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Endpoint: logout

### Summary

Revoke the current bearer token.

### URL

```text
/api/v1/logout
```

### Method

```text
POST
```

### Authentication

- Requires token: yes
- Guard: `auth:sanctum`
- Header: `Authorization: Bearer <token>`

### Requirements

No path params, query params, or request body.

### Expected Success Response

HTTP status: `200`

```json
{
  "success": true,
  "message": "Logout successful."
}
```

Recommended frontend behavior:

- Call logout when possible.
- Always clear local token after logout action completes.
- If logout returns `401`, still clear local token.

### Expected Failure Responses

Missing/invalid token, HTTP status: `401`

```json
{
  "message": "Unauthenticated."
}
```

### cURL Example

```bash
export APP_URL="https://api.2pmsuite.com"
TOKEN="<your_token>"

curl -s -X POST "$APP_URL/api/v1/logout" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool
```

---

## Suggested Phase 1 Frontend Flow

### Register Flow

1. Submit `POST /api/v1/register`.
2. Confirm `success === true`.
3. Store `data.token`.
4. Store or hydrate `data.user`.
5. Navigate to the design-only authenticated main page.

### Login Flow

1. Submit `POST /api/v1/login`.
2. Confirm `success === true`.
3. Store `data.token`.
4. Store or hydrate `data.user`.
5. Navigate to the design-only authenticated main page.

### App Boot / Route Guard Flow

1. Check local token.
2. If no token, show public auth routes.
3. If token exists, call `GET /api/v1/me`.
4. If `200` and `success === true`, allow protected route.
5. If `401`, clear token and redirect to login.

### Forgot / Reset Password Flow

1. User submits email to `POST /api/v1/forgot-password`.
2. Show generic success message.
3. User receives email link:

```text
https://2pmsuite.com/reset-password?token={token}&email={email}
```

4. Reset password screen reads `token` and `email` from URL.
5. Submit new password to `POST /api/v1/reset-password`.
6. On success, redirect to login.

## Full Phase 1 Smoke Test

Use a unique test email each time.

```bash
export APP_URL="https://api.2pmsuite.com"
export TEST_EMAIL="phase1-$(date +%s)@example.com"
export TEST_PASSWORD="Password123!"

# Register
REGISTER_RESPONSE=$(curl -s -X POST "$APP_URL/api/v1/register" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"name\": \"Phase 1 Test Leader\",
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"${TEST_PASSWORD}\",
    \"password_confirmation\": \"${TEST_PASSWORD}\",
    \"role\": \"leader\",
    \"business_name\": \"Phase 1 Test Practice\"
  }")

echo "$REGISTER_RESPONSE" | python3 -m json.tool

TOKEN=$(echo "$REGISTER_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# Me
curl -s -X GET "$APP_URL/api/v1/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool

# Logout
curl -s -X POST "$APP_URL/api/v1/logout" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | python3 -m json.tool

# Login again
curl -s -X POST "$APP_URL/api/v1/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"${TEST_PASSWORD}\"
  }" | python3 -m json.tool
```

## Phase 1 Acceptance Checklist

- Login form calls `POST /api/v1/login`.
- Register form calls `POST /api/v1/register`.
- Forgot password form calls `POST /api/v1/forgot-password`.
- Reset password form calls `POST /api/v1/reset-password`.
- Auth guard calls `GET /api/v1/me`.
- Logout calls `POST /api/v1/logout`.
- API base URL is `https://api.2pmsuite.com`.
- Token is included only on protected routes.
- Validation errors are shown from `errors`.
- Invalid credentials show `Invalid email or password.`
- User lands on the design-only main page after login/register.
- No onboarding, assessment, business planning, team, admin, or mobile APIs are used in Phase 1.
