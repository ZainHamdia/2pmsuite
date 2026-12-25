# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⛔ Phase-Gated Execution (READ FIRST)

Backend APIs are now live. Frontend↔backend integration is governed by **[`EXECUTION_PLAN.md`](./EXECUTION_PLAN.md)** and the backend's **[`FRONTEND_PHASED_IMPLEMENTATION_PLAN.md`](./FRONTEND_PHASED_IMPLEMENTATION_PLAN.md)**. Before writing any feature code:

1. **Work one phase at a time, one step at a time — never skip a step.** For the current phase only: **(1) implement the design** (from `design.pen`, UI/mock only) → **(2) connect ONLY this phase's APIs** (View → ViewModel → Repository → api-client) → **(3) test & confirm** → **(4) STOP and wait** for the user to approve moving to the next phase.
2. **Never** start a step before the previous one is done, and **never** start the next phase without explicit user approval.
3. **Never** touch **Admin** or **Mobile** screens (out of scope until Phase 10 is accepted).
4. Follow **[`CLEAN_MVVM_ARCHITECTURE.md`](./CLEAN_MVVM_ARCHITECTURE.md)** for layering. **As of Phase 1 the app is BFF-only:** the browser never calls the backend directly — View → ViewModel → Repository → same-origin api-client → Next.js `app/api/*` route → `serverFetch` → Laravel. Token is an **httpOnly cookie**. Code lives in `src/core/*` (api-client/repositories/types); ≤400 lines/file; every page is a thin orchestrator with its own `components/` folder; no shared components. Standalone runtime only (static export is incompatible).
5. Check the **Phase Tracker** in `EXECUTION_PLAN.md` to know the current phase/step; update it after each step.

Note: `design.pen` must be open in the Pencil editor to be readable (Pencil reads the active tab, not a path). The repo's `designs/*.png` and the mobile/admin frames are out of scope.

## Development Commands

- `npm run build` - Build for production (standalone output)
- `npm run build:siteground` - Build for SiteGround deployment (static export with trailing slashes)
- `npm run dev:turbo` - Start development server with Turbopack
- `npm run dev:port` - Start development server on port 3000
- `npm run dev:clean` - Clean development restart (removes .next folder)
- `npm run restart` - Kill port 3000 and restart dev server
- `npm run lint` - Run Next.js linting

**DO NOT run `npm run dev`** - Development server is already running in a separate terminal. Always run `npm run lint` after making changes. No test framework is configured.

## Project Overview

**2PM Suite** (formerly Elevate) - a leadership and business coaching platform. Personalized plans, expert-driven insights, and progress tracking for business leaders and their teams. Domain: `2pmsuite.com`, tagline: "Practice Excellence".

**Phase 1 (current)**: Frontend-only with static/mock data. No backend integration. Middleware (`middleware.ts`) allows all routes through. Data persisted to localStorage. Login uses a server action (`app/actions.ts`) that calls the auth repository, but currently works with mock/placeholder endpoints.

Two user types: **Leader** (primary - business owner/executive) and **Team Members** (invited by leader, limited access).

## Architecture

**Next.js 15.4+** with App Router, **React 19**, **TypeScript** (strict), **TailwindCSS 3** + **Shadcn/ui** (51 components in `components/ui/`), **next-themes** for dark/light mode.

**Path alias**: `@/*` maps to the project root (not `./src/`). This means `@/lib/utils` resolves to `lib/utils.ts` (Shadcn's `cn()` utility), while `@/src/lib/api-client` resolves to `src/lib/api-client.ts`.

### Build Configuration (`next.config.mjs`)
- ESLint and TypeScript errors are **ignored during builds** (`ignoreDuringBuilds: true`, `ignoreBuildErrors: true`)
- Images are unoptimized (no Next.js image optimization)
- Output: `standalone` (default) or `export` (SiteGround via `DEPLOYMENT_TARGET` env var)
- Package imports optimized for `lucide-react` and `@radix-ui/react-icons`

### Key Routes
```
app/
├── page.tsx                           # Landing page (public)
├── actions.ts                         # Server actions (login via auth repository)
├── login/page.tsx                     # Login
├── signup/page.tsx                    # Registration
├── logout/route.ts                    # Logout API route
├── onboarding/                        # 5-step onboarding wizard
│   ├── page.tsx
│   ├── constants.ts                   # Leadership styles, goals, country data
│   └── viewmodels/
├── dashboard/                         # Main app (all protected routes)
│   ├── layout.tsx                     # Sidebar nav + theme toggle + mobile menu
│   ├── page.tsx                       # Dashboard overview
│   ├── viewmodels/
│   ├── profile/page.tsx               # User profile
│   ├── settings/page.tsx              # User settings
│   ├── leadership/                    # Leadership module
│   │   ├── page.tsx                   # Overview
│   │   ├── core/page.tsx              # Core leadership info
│   │   ├── goals/page.tsx             # Leadership goals
│   │   └── training/page.tsx          # Training recommendations
│   ├── business/                      # Business module
│   │   ├── page.tsx                   # Overview
│   │   ├── constants.ts               # Business-specific constants
│   │   ├── vision-brand/page.tsx      # Vision & brand
│   │   ├── business-model/page.tsx    # Business model
│   │   ├── planning/page.tsx          # Business planning
│   │   └── strategy/page.tsx          # Business strategy
│   └── team/
│       ├── page.tsx                   # Team overview
│       ├── components/                # Shared team components
│       ├── add/page.tsx               # Add team member
│       └── edit/[id]/page.tsx         # Edit team member (dynamic route)
```

### MVVM Pattern

Most data-driven pages under `app/dashboard/` and `app/onboarding/` follow **MVVM**:

- **View** (`page.tsx`): Renders UI, calls ViewModel hook
- **ViewModel** (`viewmodels/*.viewmodel.ts`): Custom React hook exporting an interface (`IXxxViewModel`) with state, actions (via `useCallback`), and computed properties
- **Model** (`src/types/`): TypeScript interfaces

Each ViewModel has a co-located `viewmodels/` folder next to its `page.tsx`. ViewModels simulate API delays with `setTimeout` (300-500ms) and include `isLoading`/`error` state fields.

**Exceptions** (static pages, no viewmodel): `dashboard/settings/`, `dashboard/profile/`, and `dashboard/leadership/reference/` (renders constants from `app/onboarding/constants.ts`). Shared, non-page components live in co-located `components/` folders (e.g. `dashboard/leadership/components/leadership-assessment.tsx`, `dashboard/team/components/`).

```typescript
// Convention: export interface + hook
export interface ILeadershipViewModel {
  state: LeadershipState
  loadData: () => void
  hasData: boolean
}
export function useLeadershipViewModel(): ILeadershipViewModel { ... }

// In page.tsx:
const viewModel = useLeadershipViewModel()
useEffect(() => { viewModel.loadData() }, [])
```

**CRITICAL: NEVER include ViewModels in useEffect dependencies** - they are object references that change every render, causing infinite loops. Always use `[]` or primitive values only.

### localStorage Conventions
- `pm_onboarding` - Onboarding wizard state (5 steps: core info, partners, leadership style, goals, training)
- `pm_user` - User session data
- `pm_goals` - Leadership goals
- `pm_training` - Training data and prompts
- `pm_team_members` - Team member data
- `user_profile` - Stored profile data (used by `src/utils/auth.ts`)
- `auth_token` - Auth token (used by `src/utils/auth.ts`)

### Two Utility Roots
- **`lib/utils.ts`** (project root) — Shadcn's `cn()` class-merge utility. Imported as `@/lib/utils`.
- **`src/lib/`** — Backend-ready API infrastructure (`api-config.ts`, `api-client.ts`, `server-auth.ts`, `server-fetch.ts`). Imported as `@/src/lib/...`.

### Source Directory (`src/`)
Contains backend-ready infrastructure (partially wired in Phase 1):
- `src/lib/api-config.ts` - API endpoint placeholders (all endpoints are `/api/...` stubs)
- `src/lib/api-client.ts` - Axios wrapper
- `src/lib/server-auth.ts` / `server-fetch.ts` - Server-side auth and fetch utilities
- `src/services/` - Service layer: `auth/` (`auth.service.ts`) and `admin/` (`admin.service.ts`, `bookings.service.ts`, `guide-videos.service.ts`)
- `src/repositories/base/` - Repository pattern with base class
- `src/contexts/AuthContext.tsx` - Auth context (not wired up yet)
- `src/types/` - Type definitions (`common/`, `domain/`, `admin/`, `auth/`, `base/`)
- `src/utils/auth.ts` - Client-side auth helpers (`isAuthenticated()`, `getStoredProfile()`, `clearAuthData()`)
- `src/components/ui/` - Additional UI components (e.g., emoji-picker) separate from `components/ui/`
- `src/features/admin/`, `src/examples/` - Empty placeholder dirs. Admin logic currently lives in `src/services/admin/`; design mockups for admin/mobile screens are in the repo-root `designs/` folder.

## Design System

### Brand Colors
- **Primary (light)**: `#2D3154` dark navy - use `pm-blue` or `primary` in Tailwind
- **Primary (dark)**: `#18C3B8` turquoise/teal - `primary` auto-switches via CSS vars
- **Custom palette**: `pm-blue` (#2D3154), `pm-blue-hover` (#1F2240), `pm-blue-muted` (#E0E3F0), `pm-teal` (#18C3B8), `pm-teal-hover` (#14A89F), `pm-teal-muted` (#CCFBF1)
- **Functional**: Success `#10B981`, Warning `#F59E0B`, Error `#EF4444`, Info `#3B82F6`

### Theming
All colors are HSL CSS variables in `app/globals.css`, consumed via `hsl(var(--variable))` in Tailwind config. Light mode is default. Dark mode via `.dark` class (managed by `next-themes`).

Key variable pairs: `--background`/`--foreground`, `--card`/`--card-foreground`, `--primary`/`--primary-foreground`, `--muted`/`--muted-foreground`, `--border`, plus dedicated `--sidebar-*` variables.

### Custom CSS Utilities (defined in `globals.css` `@layer components`)
- `.pm-gradient` - Navy-to-turquoise gradient for buttons (135deg #2D3154 to #18C3B8)
- `.glass-card` - Glass morphism with backdrop blur (light/dark aware)
- `.pm-progress` - Turquoise progress bar gradient
- `.pm-card-hover` - Card lift effect on hover (translateY -2px + shadow)
- `.pm-text-glow` - Turquoise text shadow for headers
- `.pm-button-shadow` - Turquoise-tinted button shadow
- `.pm-focus-glow` - Turquoise focus ring glow
- `.animate-shimmer` / `.skeleton` - Loading state animations

### Custom Tailwind Shadows
- `shadow-pm` / `shadow-pm-dark` - Card shadows
- `shadow-pm-button` - Turquoise-tinted CTA shadow

### Typography
- **Font**: Inter via `next/font/google` with CSS variable `--font-sans`
- **Border Radius**: `--radius: 0.75rem` (12px)

### Key Libraries
- **recharts** - Dashboard charts and visualizations
- **highcharts** - Additional charting (used alongside recharts)
- **@xyflow/react** + **dagre** - Node-based flow diagrams with auto-layout
- **react-hook-form** + **zod** - Form handling and validation
- **sonner** - Toast notifications (Toaster in root layout)
- **lucide-react** - Icons (460+)
- **date-fns** - Date utilities
- **embla-carousel-react** - Carousels
- **cmdk** - Command palette / search
- **vaul** - Drawer component
- **react-resizable-panels** - Resizable panel layouts

## Phase 1 Migration Notes

When 2PM backend is ready:
1. Update `src/lib/api-config.ts` with real endpoints
2. Replace mock data in ViewModels with API calls via `src/lib/api-client.ts`
3. Wire up `src/contexts/AuthContext.tsx` and implement real auth in `middleware.ts`
4. Connect `src/repositories/` and `src/services/` layers
5. Update `app/actions.ts` server action to use real auth endpoints
