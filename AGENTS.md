# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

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

**Phase 1 (current)**: Frontend-only with static/mock data. No backend integration. Authentication is mocked (any credentials work). Middleware allows all routes. Data persisted to localStorage.

Two user types: **Leader** (primary - business owner/executive) and **Team Members** (invited by leader, limited access).

## Architecture

**Next.js 15.4+** with App Router, **React 19**, **TypeScript** (strict), **TailwindCSS 3** + **Shadcn/ui** (50+ components), **next-themes** for dark/light mode.

**Path alias**: `@/*` maps to the project root (not `./src/`).

### Build Configuration (`next.config.mjs`)
- ESLint and TypeScript errors are **ignored during builds** (`ignoreDuringBuilds: true`, `ignoreBuildErrors: true`)
- Images are unoptimized (no Next.js image optimization)
- Output: `standalone` (default) or `export` (SiteGround via `DEPLOYMENT_TARGET` env var)
- Package imports optimized for `lucide-react` and `@radix-ui/react-icons`

### Key Routes
```
app/
├── page.tsx                           # Landing page (public)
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
│   ├── leadership/                    # Leadership module
│   │   ├── page.tsx                   # Overview
│   │   ├── core/page.tsx              # Core leadership info
│   │   ├── goals/page.tsx             # Leadership goals
│   │   └── training/page.tsx          # Training recommendations
│   ├── business/page.tsx              # Business module
│   └── team/
│       ├── page.tsx                   # Team overview
│       └── add/page.tsx               # Add team member
```

### MVVM Pattern

Every page under `app/dashboard/` and `app/onboarding/` follows **MVVM**:

- **View** (`page.tsx`): Renders UI, calls ViewModel hook
- **ViewModel** (`viewmodels/*.viewmodel.ts`): Custom React hook exporting an interface (`IXxxViewModel`) with state, actions (via `useCallback`), and computed properties
- **Model** (`src/types/`): TypeScript interfaces

Each ViewModel has a co-located `viewmodels/` folder next to its `page.tsx`. ViewModels simulate API delays with `setTimeout` (300-500ms) and include `isLoading`/`error` state fields.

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

### Source Directory (`src/`)
Contains backend-ready infrastructure (not actively used in Phase 1):
- `src/lib/api-config.ts` - API endpoint placeholders
- `src/lib/api-client.ts` - Axios wrapper
- `src/services/` - Service layer (auth, admin, bookings, guide-videos)
- `src/repositories/` - Repository pattern with base class
- `src/contexts/AuthContext.tsx` - Auth context (not wired up yet)
- `src/types/domain/` - Domain type definitions (auth, booking, admin)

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
- **react-hook-form** + **zod** - Form handling and validation
- **sonner** - Toast notifications (Toaster in root layout)
- **lucide-react** - Icons (460+)
- **date-fns** - Date utilities
- **embla-carousel-react** - Carousels

## Phase 1 Migration Notes

When 2PM backend is ready:
1. Update `src/lib/api-config.ts` with real endpoints
2. Replace mock data in ViewModels with API calls via `src/lib/api-client.ts`
3. Wire up `src/contexts/AuthContext.tsx` and implement real auth in `middleware.ts`
4. Connect `src/repositories/` and `src/services/` layers
