# 2PM Suite — Frontend Execution Plan (Phase-Gated)

> **This is the governing process document for connecting the 2PM frontend to the live backend.**
> It binds three sources together and defines the **strict, non-skippable workflow** for every phase.
>
> Sources:
> - **What to build (phases, endpoints, acceptance):** [`FRONTEND_PHASED_IMPLEMENTATION_PLAN.md`](./FRONTEND_PHASED_IMPLEMENTATION_PLAN.md) (provided by the backend team)
> - **How to build it (layering):** [`CLEAN_MVVM_ARCHITECTURE.md`](./CLEAN_MVVM_ARCHITECTURE.md)
> - **What it must look like:** `design.pen` (final designs — open in the Pencil editor)

---

## 0. The Iron Rule — Never Jump a Step

Work proceeds **one phase at a time**, and **within a phase, one step at a time, in order**. A step may not begin until the previous step is finished and confirmed.

```
For the CURRENT phase only:

  STEP 1 ── Design        Implement the updated design (UI only, mock/placeholder data)
     │                    Match design.pen exactly. No API calls yet.
     ▼
  STEP 2 ── Connect APIs  Wire ONLY this phase's endpoints through the MVVM stack
     │                    (View → ViewModel → Repository → api-client). No other phase's APIs.
     ▼
  STEP 3 ── Test & Confirm  Run both test layers (technical + product concept).
     │                      Report results. Fix until green.
     ▼
  STEP 4 ── STOP          Wait for the user to explicitly say "move to next phase".
                          Do NOT start the next phase automatically.
```

### Hard prohibitions
- ❌ **Do not** start Step 2 (APIs) before Step 1 (design) for the current phase is done and confirmed.
- ❌ **Do not** start Step 3 (testing) before Step 2 is complete.
- ❌ **Do not** start the next phase before the user explicitly approves the current one.
- ❌ **Do not** implement screens, endpoints, or data from a future phase "while you're in here."
- ❌ **Do not** touch **Admin** or **Mobile** screens — they are out of scope until the entire main web app (Phase 10) is accepted.
- ❌ **Do not** mix concepts: Business plans are operating plans, **not** leadership goals. Leadership assessment is the **21-question Revision 2** flow, **not** current-style/desired-style.

### Before starting ANY step, confirm:
1. Which phase are we in? (see the Tracker below)
2. Which step of that phase? (Design / API / Test)
3. Is `design.pen` open in Pencil so the design is readable? (required for Step 1)

---

## 1. Architecture Binding (must follow `CLEAN_MVVM_ARCHITECTURE.md`)

> **SUPERSEDED in Phase 1 (BFF / no direct API).** Per the updated `CLEAN_MVVM_ARCHITECTURE.md`, the
> browser never calls the backend directly. All calls go through same-origin Next.js route handlers
> that proxy to Laravel; the token lives in an **httpOnly cookie**. This replaces the earlier
> "direct api-client → backend" approach from Phase 0.

```
View (page.tsx) → ViewModel (*.viewmodel.ts) → Repository (src/core/repositories/*) →
  api-client (same-origin, src/core/api-client.ts) → Next.js route (app/api/*) → serverFetch → Laravel API
```

Rules carried over and enforced per phase:
- **View**: UI only. No business logic, no API calls, no direct storage access. Calls ViewModel methods.
- **ViewModel**: state, validation, `isLoading`/`error`/`validationErrors`. Calls a **Repository** — never `fetch`/`localStorage` directly. Checks `response.success`.
- **Repository** (`src/core/repositories/*.repository.ts`): the ONLY place that talks to `apiClient`; calls same-origin `/api/*` routes; returns typed domain data.
- **Next.js route handler** (`app/api/*`): the ONLY place that talks to Laravel (via `serverFetch`); reads the httpOnly `auth_token` cookie and injects `Authorization: Bearer`.
- **NEVER** put a ViewModel object in a `useEffect` dependency array. Use `[]`.
- **Runtime:** standalone Node server only (static export can't run routes/middleware → incompatible with this auth model).

### API contract (from the backend plan)
- **Base URL:** `https://api.2pmsuite.com` → set via `NEXT_PUBLIC_API_BASE_URL` (read **server-side** by route handlers, consumed via `src/lib/api-config.ts`).
- **User prefix:** `/api/v1` (Admin prefix `/admin/api/v1` is **out of scope**).
- **Response envelope (always check `success`, not just HTTP status):**
  ```json
  { "success": true,  "message": "...", "data": { } }
  { "success": false, "message": "...", "errors": { } }
  ```
  `BaseRepository` already checks `response.success` — keep that pattern.
- **AI generation failures** (vision/brand, business plan, strategy, training plan, career path, team summary) must render as **safe, retryable errors** and must **not** overwrite existing active content or crash the UI.

---

## 2. Phase Tracker

Status legend: ⬜ Not started · 🟦 In progress · ✅ Accepted by user

> **Note on existing code:** the repo already contains Phase-1-style **mock** screens (built on `localStorage`) for most modules, and design-time scaffolding (`api-client.ts`, `api-config.ts` stubs, `BaseRepository`). Each phase **updates the design to match `design.pen`** and then **replaces that module's mock with real API calls**. Existing mock ≠ phase complete.

| Phase | Name | Status | Current Step |
|------:|------|:------:|--------------|
| 0 | App Foundation | 🟦 | Steps 1–3 done — awaiting user acceptance |
| 1 | Auth & Main Page Shell | ✅ | Accepted (BFF + httpOnly cookie) |
| 2 | Leader Profile & Onboarding | ✅ | Accepted |
| 3 | Leadership Assessment (Rev 2, 21-Q) | ✅ | Accepted (assessment inline in onboarding + dedicated route) |
| 4 | Leadership Goals & Training | 🟦 | Steps 1–3 done — awaiting acceptance |
| 5 | Business Planning | ⬜ | — |
| 6 | Team Management | ⬜ | — |
| 7 | Team Member Web Portal | ⬜ | — |
| 8 | Coaching Inquiries | ⬜ | — |
| 9 | Real Main Dashboard | ⬜ | — |
| 10 | Main Web UAT Polish | ⬜ | — |

**→ Update this table at the end of every step.** Set status to ✅ only after the user explicitly accepts the phase.

---

## 3. Phase → Design Screens → Routes Map

Each phase's Step 1 (design) implements the listed `design.pen` frames into the listed routes.

| Phase | `design.pen` frames | Frontend routes / files |
|------:|---------------------|--------------------------|
| 0 | Sidebar/shell shared across all dashboard frames | `app/dashboard/layout.tsx`, `src/lib/*`, `middleware.ts`, shared loading/empty/error components |
| 1 | Landing Page, Login, Signup, Leader Dashboard *(design-only)*, Dialog — Logout Confirm, Dropdown — User Avatar Menu | `app/page.tsx`, `app/login`, `app/signup`, `app/logout`, `app/dashboard/page.tsx` *(shell only)*, `app/actions.ts` |
| 2 | Leader Core Information, Leader Profile, Leader Settings, Onboarding + **Step 2 — Partners**, Dialog — Edit Partner Info | `app/dashboard/leadership/core`, `app/dashboard/profile`, `app/dashboard/settings`, `app/onboarding` |
| 3 | Onboarding **Step 3 — Assessment**, Dialog — Leadership Assessment, Dialog — Leadership Assessment Result | new assessment route under `app/dashboard/leadership/` + onboarding step |
| 4 | Leader Leadership (overview), Leadership Goals, Leadership Training, Leadership Reference, Onboarding **Step 4 — Goals**, **Step 5 — Training**, Dialog — Add/Edit Goal, AlertDialog — Delete Goal | `app/dashboard/leadership` (+ `goals`, `training`, `reference`), `app/onboarding` |
| 5 | Leader Business Overview, Vision & Brand, Business Model, Business Planning, 5-Year Strategy, Dialog — Edit Business Details, Dialog — Quarterly Check-in | `app/dashboard/business` (+ `vision-brand`, `business-model`, `planning`, `strategy`) |
| 6 | Leader Team Overview, Add Team Member, Edit Team Member, Dialog — Member Profile, Remove Team Member, Culture Assessment, Org Chart, Dropdown — Member Row Actions | `app/dashboard/team` (+ `add`, `edit/[id]`) |
| 7 | ⚠️ **Design gap** — see §4 | new `app/member/*` (web) routes |
| 8 | Dialog — Connect with Coach (⚠️ partial — see §4) | new `app/coach-inquiries/*` + dialog |
| 9 | Leader Dashboard *(real data)* | `app/dashboard/page.tsx` |
| 10 | All states across all screens | whole main web app |

**Out of scope (do not build):** Admin Overview, Admin Leaders, Admin Leader Detail, Admin Leader vs Team Compare, Admin Inquiries Inbox · Team Mobile Home / Growth / Goals / Profile.

---

## 4. Known Gaps to Resolve Before Their Phase

Raise these with the user/designer **before** starting the affected phase — do not invent screens.

- **Phase 1 — Forgot/Reset password:** backend exposes `forgot-password` / `reset-password`, but `design.pen` has **no** screens for them. Need design or approval to design them.
- **Phase 7 — Team Member Web Portal:** the only member-portal designs are the **Mobile** frames (out of scope). There are **no desktop web** member-portal screens (home, profile, goals, training, career path). Need designs before Phase 7.
- **Phase 8 — Coaching Inquiries:** only a **"Connect with Coach"** dialog exists. No inquiry **list**, **public inquiry form**, or **`/coach-inquiries/{id}`** detail route in the design. Need designs/approval.

---

## 5. Per-Phase Definition of Done

A phase is **done** (eligible for user acceptance) only when ALL hold:

**Step 1 — Design**
- [ ] Every in-scope `design.pen` frame for the phase is implemented and visually matches (layout, type, color, spacing).
- [ ] Built per MVVM (dumb View; logic in ViewModel). Mock/placeholder data still allowed here.
- [ ] `npm run lint` passes.

**Step 2 — APIs (this phase's endpoints only)**
- [ ] A Repository exists for each resource; ViewModels call Repositories, not storage/axios directly.
- [ ] Correct method/path/payload for every endpoint listed in the phase.
- [ ] `success` envelope handled; loading/empty/error/validation states wired.
- [ ] AI-generation endpoints show retryable errors and never destroy active content.
- [ ] `npm run lint` passes; `npm run build` passes.

**Step 3 — Test & Confirm** (run BOTH layers — see backend plan §"Testing After Each Phase")
- [ ] **Technical:** routes load, forms submit, correct API calls, validation shows, auth guards work, loading/error states work.
- [ ] **Product concept:** data matches the 2PM concept, role boundaries hold, team-member privacy holds, assessment follows Rev 2, business planning ≠ leadership goals, generated content is traceable.
- [ ] Results reported to the user.

**Step 4 — Gate**
- [ ] User explicitly says to proceed. Tracker updated to ✅. Only then may the next phase begin.

---

## 6. Recommended Phase Order

`0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10`

After Phase 10 is accepted, a **separate** plan begins for the Admin portal and Mobile app.
