# 🏗️ CLEAN MVVM ARCHITECTURE - DEVELOPER RULES

> **Mandatory Architecture Pattern**: View → ViewModel → Repository → Next.js API Route → Laravel API

## 🟦 2PM PROJECT CONVENTIONS — READ FIRST (override the brightwashing examples below)

The examples throughout this document came from the brightwashing-admin project. Their **structure
and rules apply**, but apply these 2PM-specific values (treat brightwashing names/values below as
illustrative — deeper line-by-line polish is pending):

- **No direct API calls.** The browser only calls same-origin Next.js routes (`/api/*`); those route
  handlers proxy to the Laravel backend via `serverFetch`. The token lives in an **httpOnly `auth_token`
  cookie**, never in JS/localStorage.
- **Backend base URL:** `https://api.2pmsuite.com`, prefix **`/api/v1`** (admin prefix is out of scope).
  Set via `NEXT_PUBLIC_API_BASE_URL` (read server-side).
- **Response envelope:** `{ success, message, data }` | `{ success, message, errors }`. ViewModels check
  **`response.success === true`** (NOT a `code` field). Validation failures are **HTTP 422** with field-keyed
  **`errors: Record<string,string[]>`** (NOT 400). Route handlers forward both `message` and `errors`.
- **Roles:** `leader`, `team_member` (NOT admin/company/agent). No RBAC permissions store in current scope.
- **No Arabic / RTL** — 2PM is LTR English; ignore the RTL dialog rules.
- **Paths in this repo:** `src/core/api-client.ts`, `src/core/repositories/*`, `src/core/types/*`;
  `src/lib/{api-config,server-fetch,server-auth}.ts`; auth state in `src/contexts/auth-context.tsx`;
  BFF routes under `app/api/auth/*`.

## ⚠️ IMPORTANT DEVELOPMENT NOTES

> **DO NOT run `npm run dev` or any development server commands** - The development server is already running. Running it again will cause port conflicts and errors.

## 📖 DOCUMENTATION SECTIONS

**Quick Navigation:**
1. **[🚀 COMPLETE IMPLEMENTATION GUIDE](#-complete-implementation-guide)** - Step-by-step guide for design-only and full API integration
2. **[⚠️ COMMON PITFALLS & SOLUTIONS](#️-common-pitfalls--solutions)** - Real issues encountered and how to fix them
3. **[🏗️ LAYER ARCHITECTURE RULES](#️-layer-architecture-rules)** - Complete data flow with Next.js API layer
4. **[🎯 ZUSTAND STATE MANAGEMENT](#-zustand-state-management)** - When and how to use Zustand for cross-page state
5. **[📡 RESPONSE STRUCTURE REQUIREMENTS](#-response-structure-requirements)** - Standard response formats
6. **[✅ PRE-DEPLOYMENT CHECKLIST](#-pre-deployment-checklist)** - Verification before deployment
7. **[📊 QUICK REFERENCE: URL CONSTRUCTION](#-quick-reference-url-construction-patterns)** - URL pattern examples

---

## 📋 CURRENT ARCHITECTURE OVERVIEW

Our React application is **transitioning to a clean 3-layer MVVM architecture** with **role-based organization**:

```
🔄 CURRENT ARCHITECTURE STRUCTURE:
/app/                           # Next.js App Router (Role-based organization)
├── admin/
│   ├── companies/              # ✅ List page with OWN viewmodels & components
│   │   ├── viewmodels/         # ViewModels for this page ONLY
│   │   │   ├── companies.viewmodel.ts  # < 400 lines
│   │   │   └── index.ts
│   │   ├── components/         # Components for this page ONLY (not shared!)
│   │   │   ├── CompaniesTable.tsx      # < 400 lines
│   │   │   ├── CompaniesTableShimmer.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   └── index.ts
│   │   └── page.tsx            # Thin page file (< 150 lines)
│   │
│   ├── agents/[id]/oil-services/  # ✅ Entity detail page with OWN components
│   │   ├── viewmodels/
│   │   │   ├── oil-services.viewmodel.ts
│   │   │   └── index.ts
│   │   ├── components/         # Components for THIS page ONLY
│   │   │   ├── OilServicesTable.tsx
│   │   │   ├── CategoryCards.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── ExportButtons.tsx
│   │   │   └── index.ts
│   │   └── page.tsx
│   │
│   ├── add-company/            # ✅ Action page with OWN components
│   │   ├── viewmodels/
│   │   ├── components/
│   │   └── page.tsx
│   └── layout.tsx
├── company/                    # Company portal (same structure)
└── agent/                      # Agent portal (same structure)

/src/
├── core/
│   ├── api-client.ts           # ✅ Centralized HTTP client
│   ├── repositories/           # ✅ Role-based data access (5 files total)
│   │   ├── auth.repository.ts
│   │   ├── admin.repository.ts
│   │   ├── company.repository.ts
│   │   ├── agent.repository.ts
│   │   ├── company-branch.repository.ts
│   │   └── index.ts
│   ├── services/               # 🔄 LEGACY: Do NOT create new files here
│   └── types/                  # ✅ Centralized type definitions
│       ├── admin/
│       ├── company/
│       ├── agent/
│       └── common.ts
├── stores/                     # ✅ Zustand stores for cross-page state
│   └── index.ts
├── features/                   # ⚠️ LEGACY: Do NOT import from here for NEW features
│   └── shared/                 # Legacy shared components (do not extend)
├── shared/                     # Design tokens and CVA variants only
│   ├── design-tokens/
│   └── components/ui/variants/
└── lib/                        # Utility functions and config
```

**KEY PRINCIPLES:**
1. **No file may exceed 400 lines** — page.tsx, components, viewmodels — no exceptions
2. **Every page MUST have a `components/` folder** — page.tsx is a thin orchestrator that imports from `./components/`
3. NO component is shared between pages — copy and adapt instead
4. `/src/features/shared/` is LEGACY — do not import for new features

## 🛡️ MANDATORY DEVELOPER RULES

> **⚠️ VIOLATION OF THESE RULES WILL RESULT IN CODE REJECTION**

---

### **🔴 CRITICAL RULES (HIGHEST PRIORITY)**

#### **RULE #1: 400 LINES MAXIMUM PER FILE — NO EXCEPTIONS**

> **No page.tsx, component, or viewmodel file should EVER exceed 400 lines of code. This is the single most important rule in the entire codebase.**

```
❌ WRONG: Single 800-line component file
❌ WRONG: A page.tsx that renders everything inline (300+ lines)
❌ WRONG: Putting all form sections in one file
✅ CORRECT: Split into multiple smaller components (each < 400 lines)
✅ CORRECT: page.tsx is a thin orchestrator (~50-150 lines) that imports from components/
```

**How to enforce:**
- **`page.tsx`**: Must be a thin orchestrator, ~50-150 lines max. It imports and composes components — it does NOT contain UI details.
- **Component files**: Break into smaller components when approaching 300 lines.
- **ViewModel files**: Split complex logic into helper functions/hooks.
- If a file grows beyond 400 lines, it MUST be refactored immediately.

---

#### **RULE #1A: RTL DIALOG TEXT ALIGNMENT MUST OVERRIDE RESPONSIVE DEFAULTS**

> **Critical UI rule**: Arabic dialogs must never rely on `dir="rtl"` alone for header or description alignment.

Radix/shadcn dialog primitives in this project default `DialogHeader` / `AlertDialogHeader` to responsive classes such as `sm:text-left`. If you only add `text-right`, desktop breakpoints can still force Arabic text to the left.

**Mandatory pattern for every RTL-aware dialog:**

```tsx
const dialogTextAlign = isRTL ? 'text-right sm:text-right' : 'text-left sm:text-left'

<DialogContent dir={isRTL ? 'rtl' : 'ltr'}>
  <DialogHeader className={dialogTextAlign}>
    <DialogTitle className={dialogTextAlign}>...</DialogTitle>
    <DialogDescription className={dialogTextAlign}>...</DialogDescription>
  </DialogHeader>
</DialogContent>
```

**Do not do this:**

```tsx
<DialogHeader className={isRTL ? 'text-right' : 'text-left'}>
```

For Arabic content inside cards, rows, dialog descriptions, warning blocks, and empty states, use `text-start` or explicit `text-right sm:text-right`. For LTR technical strings such as IDs, keep `dir="ltr"` if needed, but still align the line to the right in RTL with the same `dialogTextAlign` pattern.

---

#### **RULE #2: EVERY PAGE MUST HAVE A `components/` FOLDER**

> **Every single page — list pages, action pages (add/edit), entity detail pages — MUST break its UI into components inside a `components/` folder directly under the page directory. No page should render all its UI inline in `page.tsx`.**

This applies to ALL page types:
- **List pages** (e.g., `app/admin/companies/`)
- **Action pages** (e.g., `app/admin/add-admin/`, `app/admin/add-company/`)
- **Entity pages** (e.g., `app/admin/company/[id]/categories/`)

```
❌ WRONG: page.tsx contains the entire form/table/UI inline (200+ lines)
❌ WRONG: No components/ folder under the page directory
❌ WRONG: page.tsx renders JSX for header, form fields, buttons, dialogs all in one file

✅ CORRECT: page.tsx is a thin orchestrator that imports from ./components/
✅ CORRECT: Each logical UI section is its own component file
✅ CORRECT: components/ folder sits directly under the page directory
```

**Required Page Structure (applies to EVERY page):**

**List Page Example:**
```
app/admin/companies/
├── page.tsx                    # Thin orchestrator (< 150 lines)
├── viewmodels/
│   ├── companies.viewmodel.ts
│   └── index.ts
└── components/
    ├── CompaniesTable.tsx      # < 400 lines
    ├── CompaniesTableShimmer.tsx
    ├── FilterBar.tsx
    └── index.ts
```

**Action Page Example (add/edit forms):**
```
app/admin/add-admin/
├── page.tsx                    # Thin orchestrator (< 150 lines)
├── viewmodels/
│   ├── add-admin.viewmodel.ts
│   └── index.ts
└── components/
    ├── AddAdminForm.tsx        # Main form layout (< 400 lines)
    ├── BasicInfoSection.tsx    # Name, email, username fields
    ├── PermissionsSection.tsx  # Role/permission checkboxes
    ├── FormActions.tsx         # Submit/cancel buttons
    └── index.ts
```

**Entity Detail Page Example:**
```
app/admin/agents/[id]/oil-services/
├── page.tsx                    # Thin orchestrator (< 150 lines)
├── viewmodels/
│   ├── oil-services.viewmodel.ts
│   └── index.ts
└── components/
    ├── OilServicesTable.tsx    # < 400 lines
    ├── OilServicesTableShimmer.tsx
    ├── CategoryCards.tsx
    ├── ExportButtons.tsx
    ├── FilterBar.tsx
    └── index.ts
```

---

#### **RULE #3: NO SHARED COMPONENTS ACROSS PAGES**

> **Each page has its own `components/` folder with its OWN components. NEVER share/reuse components between pages.**

```
❌ WRONG: Using shared dashboard from /src/features/shared/
❌ WRONG: Importing components from another page's folder
❌ WRONG: Creating "reusable" components used by multiple pages

✅ CORRECT: Each page has its own components folder
✅ CORRECT: Copy and adapt components when needed for new pages
✅ CORRECT: Independent, self-contained pages
```

**Why this matters:**
- Shared components create ripple effects (change one, break many)
- Adding props for different use cases (companyId vs agentId) creates complexity
- Independent components are easier to maintain and test
- Each page can evolve independently without affecting others

**What about code duplication?**
- Code duplication is ACCEPTABLE and PREFERRED over shared complexity
- Copy-paste + adapt is faster than debugging shared component issues
- Each page's needs will diverge over time anyway
- Maintenance cost of duplication < maintenance cost of shared complexity

---

### **🚫 FORBIDDEN PRACTICES**

1. **❌ NEVER create new files in `/src/core/services/` (LEGACY)**
   - This folder is being phased out
   - Use existing services for current features
   - Create ViewModels for NEW features

2. **❌ NEVER create new scattered type files**
   - No new files in `/src/core/types/[role]/[feature].ts`
   - Use existing type files for current features
   - Types go in ViewModels for NEW features

3. **❌ NEVER bypass the Repository layer**
   - Components can call services (CURRENT) or ViewModels (NEW)
   - Services/ViewModels call repositories
   - Repositories call APIClient

4. **❌ NEVER put business logic in components**
   - Components are for UI rendering ONLY
   - Logic goes in services (CURRENT) or ViewModels (NEW)

5. **❌ NEVER create multiple repository files per role**
   - ✅ EXISTING: 4 repository files in `/src/core/repositories/`
   - One repository file per role maximum
   - Add methods to existing files only

6. **❌ NEVER nest action pages inside feature folders**
   - ❌ WRONG: `/app/admin/companies/add/page.tsx`
   - ✅ CORRECT: `/app/admin/add-company/page.tsx`
   - Action pages must be standalone at the role level
   - This keeps routing clean and pages independent

7. **❌ NEVER create files larger than 400 lines**
   - See RULE #1 above
   - Split large files into smaller components immediately
   - Refactor existing large files when modifying them

8. **❌ NEVER import components from `/src/features/shared/` for NEW features**
   - Legacy shared components exist but should not be extended
   - Create page-specific components instead
   - See RULE #3 above

9. **❌ NEVER put all UI in page.tsx without a `components/` folder**
   - See RULE #2 above
   - Every page — including action pages like `add-admin`, `add-company`, `edit-role` — MUST have a `components/` folder
   - `page.tsx` is a thin orchestrator that imports and composes components
   - Forms must be split into logical sections (BasicInfoSection, PermissionsSection, FormActions, etc.)

### **✅ MANDATORY PRACTICES**

1. **✅ Page Organization: Three Types of Pages**

   > **ALL three types MUST have a `components/` folder. No exceptions.**

   **A. List/Index Pages** (Plural, for listing multiple items)
   - Pattern: `/app/[role]/[features]/page.tsx`
   - Example: `/app/admin/companies/page.tsx` (lists all companies)
   - Purpose: Display collections of items with tables, filters, pagination
   - `components/`: Table, shimmer, filter bar, dialogs

   **B. Action Pages** (Singular with action prefix, for standalone operations)
   - Pattern: `/app/[role]/[action-feature]/page.tsx`
   - Examples:
     - `/app/admin/add-admin/page.tsx` (form to add new admin)
     - `/app/admin/add-company/page.tsx` (form to add new company)
     - `/app/admin/edit-company/[id]/page.tsx` (form to edit company)
   - Purpose: Standalone operations like add, edit, create
   - `components/`: Form sections (BasicInfoSection, PermissionsSection, FormActions, etc.)
   - ❌ NEVER nest inside feature folders (e.g., `/app/admin/companies/add/` is WRONG)

   **C. Standalone Dynamic Pages** (Singular with dynamic route, for entity-specific features)
   - Pattern: `/app/[role]/[entity]/[id]/[feature]/page.tsx`
   - Examples:
     - `/app/admin/company/[id]/categories/page.tsx` (categories for specific company)
     - `/app/admin/company/[id]/analytics/page.tsx` (analytics for specific company)
   - Purpose: Features that belong to a specific entity but are accessed independently
   - `components/`: Table, cards, charts, dialogs specific to this entity view
   - Key Points:
     - Use **SINGULAR** entity name (`company` not `companies`)
     - Place at role level, NOT nested under list pages
     - Accessed via buttons in tables (e.g., "View Categories" button in companies table row)
     - ❌ WRONG: `/app/admin/companies/[id]/categories/` (nested under list page)
     - ✅ CORRECT: `/app/admin/company/[id]/categories/` (standalone at role level)

   **General Rules:**
   - ✅ Each page has its own `viewmodels/` and `components/` folders
   - ✅ Components are specific to that page ONLY (NEVER shared across pages)
   - ✅ Every file must be < 400 lines (split if larger)
   - ✅ Page files should be thin (< 150 lines), delegate to components
   - ✅ Keep all pages at the role level for clean routing
   - ✅ Copy-paste components between pages is PREFERRED over sharing

2. **✅ CURRENT Features: Use existing services**
   - Continue using services in `/src/core/services/` for existing features
   - Import from service index files: `import { useCompanyService } from '@/src/core/services/company'`

3. **✅ NEW Features: Create MVVM pattern**
   - Create ViewModels in `/app/[role]/[feature]/viewmodels/` (co-located with page)
   - Use `function use[Feature]ViewModel()` pattern
   - Return state, actions, and computed properties

4. **✅ ALL API calls go through repositories**
   - ✅ USE EXISTING: 4 repository files in `/src/core/repositories/`
   - Add methods to existing files: auth, admin, company, agent
   - Never create new repository files

5. **✅ Repository imports**
   - Always use absolute imports: `import { useCompanyRepository } from '@/src/core/repositories'`
   - ViewModels also use absolute imports: `import { useAdminRepository } from '@/src/core/repositories'`

## 🚀 COMPLETE IMPLEMENTATION GUIDE

> **This section provides step-by-step instructions for implementing new features from scratch, covering both design-only and full API integration scenarios.**

### **📋 IMPLEMENTATION CHECKLIST**

Before starting any feature implementation, determine your path:

- **Path A: Design Only** → Create UI components with mock data, no API integration
- **Path B: Full API Integration** → Complete implementation including Next.js API routes, types, ViewModels, and UI

---

### **PATH A: DESIGN-ONLY IMPLEMENTATION**

Use this when you need to create the UI first without connecting to real APIs.

#### **Step A1: Create Types with Mock Data**
```typescript
// Location: src/core/types/admin/companies.ts
export interface Company {
  id: number
  name: string
  username: string
  is_enabled: boolean
  // ... other fields
}

// Mock data for development
export const MOCK_COMPANIES: Company[] = [
  { id: 1, name: "شركة برايت", username: "bright_company", is_enabled: true },
  { id: 2, name: "شركة النور", username: "alnour_company", is_enabled: true },
]
```

#### **Step A2: Create Component with Mock Data**
```typescript
// Location: app/admin/companies/page.tsx
import { MOCK_COMPANIES } from '@/src/core/types/admin/companies'

export default function CompaniesPage() {
  const [companies, setCompanies] = useState(MOCK_COMPANIES)
  const [isLoading, setIsLoading] = useState(false)

  return (
    <CompaniesTable
      companies={companies}
      isLoading={isLoading}
    />
  )
}
```

#### **Step A3: Verify Design**
- Test all UI states (loading, error, empty, populated)
- Verify RTL/LTR layouts
- Check responsive design
- Validate accessibility

---

### **PATH B: FULL API INTEGRATION**

Complete implementation following MVVM architecture pattern.

#### **Step B0: Read API Documentation**
**⚠️ CRITICAL**: Always read the Laravel API documentation first!

```bash
# Example: Read companies API doc
cat /path/to/docs/admin-v3-companies-index.md
```

**Extract key information:**
- ✅ Laravel endpoint: `/admin/v3/admin/companies/`
- ✅ HTTP method: `GET`
- ✅ Query params: `query`, `page`, `per_page`
- ✅ Response structure: `{ code, message, data: { data, current_page, ... } }`
- ✅ Authentication: Bearer token with `admin-token` role

#### **Step B1: Create/Update Type Definitions**
```typescript
// Location: src/core/types/admin/companies.ts

// Request types
export interface CompaniesQueryParams {
  query?: string
  page?: number
  per_page?: number
}

// Response types (MUST match Laravel API exactly)
export interface Company {
  id: number
  name: string
  name_en: string | null
  username: string
  is_enabled: boolean
  // ... all fields from API doc
}

export interface CompaniesPaginatedData {
  data: Company[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

// API Response (MUST include 'code' field!)
export interface CompaniesApiResponse {
  code: number              // ⚠️ CRITICAL: Required for ViewModel
  message: string
  data: CompaniesPaginatedData
}
```

**✅ Type Definition Checklist:**
- [ ] All fields match Laravel API documentation
- [ ] Nullable fields marked with `| null`
- [ ] Response includes `code`, `message`, and `data`
- [ ] Pagination structure matches backend
- [ ] Types exported for reuse

#### **Step B2: Create Next.js API Route**
```typescript
// Location: app/api/admin/companies/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import serverFetch from '@/src/lib/server-fetch'
import { API_CONFIG } from '@/src/lib/api-config'

export async function GET(request: NextRequest) {
  try {
    // 1. Get authentication from cookies
    const cookieStore = await cookies()
    const token = cookieStore.get('auth_token')?.value
    const role = cookieStore.get('user_role')?.value
    const language = cookieStore.get('NEXT_LOCALE')?.value || 'ar'

    // 2. Validate authentication
    if (!token) {
      return NextResponse.json({
        success: false,
        message: 'Authentication required'
      }, { status: 401 })
    }

    if (role !== 'admin') {
      return NextResponse.json({
        success: false,
        message: 'Admin access required'
      }, { status: 403 })
    }

    // 3. Extract and forward query parameters
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('query')
    const page = searchParams.get('page')
    const per_page = searchParams.get('per_page')

    // 4. Build query string for Laravel API
    const queryParams = new URLSearchParams()
    if (query) queryParams.append('query', query)
    if (page) queryParams.append('page', page)
    if (per_page) queryParams.append('per_page', per_page)

    const queryString = queryParams.toString()

    // 5. ⚠️ CRITICAL: Construct URL correctly (avoid duplication!)
    // Laravel doc says: /admin/v3/admin/companies/
    // BASE_URL is: https://api.2pmsuite.com/api/v1
    // Remove /admin/v3 prefix since it's already in BASE_URL
    const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/${queryString ? `?${queryString}` : ''}`

    // 6. Call Laravel API
    const resp = await serverFetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Language': language,
      },
    })

    const data = await resp.json()

    // 7. Handle errors
    if (!resp.ok) {
      return NextResponse.json({
        code: data?.code || resp.status,
        message: data?.message || 'Failed to retrieve companies',
        data: data?.data || null
      }, { status: resp.status })
    }

    // 8. ⚠️ CRITICAL: Ensure response includes 'code' field
    return NextResponse.json({
      code: 200,
      message: data?.message || 'Companies retrieved successfully',
      data: data?.data || null
    })

  } catch (error: any) {
    console.error('Companies API route error:', error)
    return NextResponse.json({
      code: 500,
      message: 'Internal server error',
      data: null
    }, { status: 500 })
  }
}
```

**✅ Next.js API Route Checklist:**
- [ ] Auth validation (token + role check)
- [ ] Query parameters extracted and forwarded
- [ ] URL constructed correctly (no path duplication)
- [ ] HTTP method matches Laravel endpoint
- [ ] Response includes `code` field
- [ ] Error handling with proper status codes
- [ ] **Validation errors use code 400 (NOT 422)**
- [ ] Language header forwarded

---

#### **🚨 CRITICAL: POST Route with Validation Example**

```typescript
// Location: app/api/admin/regions/route.ts
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth_token')?.value
    const role = cookieStore.get('user_role')?.value
    const language = cookieStore.get('NEXT_LOCALE')?.value || 'ar'

    // Authentication validation
    if (!token) {
      return NextResponse.json({
        code: 401,
        message: 'Authentication required',
        data: null
      }, { status: 401 })
    }

    if (role !== 'admin') {
      return NextResponse.json({
        code: 403,
        message: 'Admin access required',
        data: null
      }, { status: 403 })
    }

    // Get JSON body from request
    const body = await request.json()
    const { name, name_en } = body

    // ⚠️ CRITICAL: Validate required fields - Use code 400, NOT 422!
    if (!name || !name_en) {
      return NextResponse.json({
        code: 400,  // ✅ Use 400 for validation errors
        message: 'Validation failed',
        data: {
          name: !name ? ['The name field is required.'] : undefined,
          name_en: !name_en ? ['The name en field is required.'] : undefined,
        }
      }, { status: 400 })  // ✅ HTTP status also 400
    }

    // Call Laravel API
    const apiUrl = `${API_CONFIG.BASE_URL}/admin/regions`
    const resp = await serverFetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Language': language,
      },
      body: JSON.stringify({ name, name_en }),
    })

    const data = await resp.json()

    // Handle errors from Laravel
    if (!resp.ok) {
      // ⚠️ CRITICAL: Laravel returns { message, errors } for validation errors
      // Must forward BOTH to frontend
      return NextResponse.json({
        code: data?.code || resp.status,
        message: data?.message || 'Failed to create region',
        errors: data?.errors || null,  // ✅ Forward errors object for field-specific errors
        data: data?.data || null
      }, { status: resp.status })
    }

    // Success response
    return NextResponse.json({
      code: 200,
      message: data?.message || 'Region created successfully',
      data: data?.data || null
    })

  } catch (error: any) {
    console.error('Create region API route error:', error)
    return NextResponse.json({
      code: 500,
      message: 'Internal server error',
      data: null
    }, { status: 500 })
  }
}
```

**Key Points:**
- ✅ **Must forward both** `message` and `errors` from Laravel
- ✅ `message` → Will be shown in toast by frontend
- ✅ `errors` → Field-specific errors shown under inputs
- ✅ Frontend handles both simultaneously
- ✅ HTTP status can be 400, 422, or any error code (we don't filter by status)

---

### **🚨 CRITICAL: Laravel Error Response Structure**

**⚠️ MANDATORY: You MUST extract errors from the correct field!**

**Laravel's Actual Response Structure:**
```typescript
// When serverFetch logs the response, you will see:
serverFetch - response: {
  status: 422,
  body: {
    message: 'من فضلك راجع المعلومات المدخلة',  // ✅ General error message
    errors: {                                      // ✅ Field-specific errors
      car_number: ['رقم المركبة مطلوب'],
      category_id: ['التصنيف غير موجود']
    }
  }
}
```

**Next.js API Route Error Handler (CORRECT PATTERN):**
```typescript
// Handle errors from Laravel
if (!resp.ok) {
  const data = await resp.json()

  // ⚠️ CRITICAL: Extract from 'errors' field, NOT 'data' field!
  return NextResponse.json({
    code: data?.code || resp.status,
    message: data?.message || 'Failed to create resource',
    errors: data?.errors || null,  // ✅ CORRECT: data?.errors
    data: null
  }, { status: resp.status })
}
```

**❌ WRONG PATTERNS (DO NOT USE):**
```typescript
// ❌ WRONG #1: Extracting from 'data' field
errors: data?.data || null  // This is WRONG! Laravel puts errors in 'errors' field

// ❌ WRONG #2: Checking status code before extraction
const fieldErrors = (resp.status === 422 && data?.errors) ? data.errors : null
// This is WRONG! Always forward errors regardless of status code

// ❌ WRONG #3: Renaming or restructuring
errors: data?.errors ? { fields: data.errors } : null  // This is WRONG! Keep original structure
```

**✅ CORRECT PATTERN (ALWAYS USE THIS):**
```typescript
// Simple and correct - just forward Laravel's response structure as-is
return NextResponse.json({
  code: data?.code || resp.status,
  message: data?.message || 'Operation failed',
  errors: data?.errors || null,  // ✅ Direct extraction from 'errors' field
  data: null
}, { status: resp.status })
```

**Why This Matters:**
- Laravel **ALWAYS** returns validation errors in the `errors` field
- The `data` field is for successful response data or nested error details
- Business logic errors (400) have `message` only (no `errors` field)
- Validation errors (422) have BOTH `message` and `errors` fields
- Your API route must forward BOTH fields unchanged

**Testing Checklist:**
- [ ] Check browser network tab for Next.js API response
- [ ] Verify `errors` object contains field-specific errors
- [ ] Verify `message` string is shown in toast
- [ ] Verify field errors appear as red text under inputs
- [ ] Verify input fields have red borders when errors exist

---

### **🚨 COMPLETE ERROR HANDLING FLOW**

**CRITICAL**: The application uses a dual error display system:
1. **Toast notifications** - Display the `message` field for general feedback
2. **Field-level errors** - Display `errors` object under specific form fields

#### **1. API Client Error Handling**

```typescript
// Location: src/core/api-client.ts
private async handleResponse<T>(response: Response, responseType: 'json' | 'blob' = 'json'): Promise<T> {
  if (!response.ok) {
    let errorData: any = {
      code: response.status,
      message: `API Error: ${response.status} ${response.statusText}`,
      errors: null,
      data: null
    };

    try {
      const jsonData = await response.json();
      // ⚠️ CRITICAL: Preserve the entire error response structure
      errorData = {
        code: jsonData.code || response.status,
        message: jsonData.message || errorData.message,
        errors: jsonData.errors || null,  // ✅ Preserve field-specific errors
        data: jsonData.data || null
      };
    } catch {
      // If we can't parse error as JSON, use the default errorData
    }

    // Throw the entire error response, not just the message
    const error = new Error(errorData.message);
    // Attach the response data to the error object
    (error as any).response = errorData;
    throw error;
  }

  // ... rest of method
}
```

#### **2. ViewModel Error Handling Pattern**

```typescript
// Location: app/[role]/[feature]/viewmodels/[feature].viewmodel.ts

interface ViewModelState {
  isSubmitting: boolean;
  error: string | null;                    // General errors (toast)
  validationErrors: Record<string, string[]> | null;  // Field errors
  success: boolean;
  // ... other state properties
}

export function useFeatureViewModel() {
  const [state, setState] = useState<ViewModelState>({
    isSubmitting: false,
    error: null,
    validationErrors: null,
    success: false,
  });

  const submitForm = useCallback(async (formData: FormData): Promise<boolean> => {
    setState(prev => ({
      ...prev,
      isSubmitting: true,
      error: null,
      validationErrors: null
    }));

    try {
      const response = await repository.createResource(formData);

      if (response.code === 200 && response.data) {
        setState(prev => ({
          ...prev,
          isSubmitting: false,
          success: true,
        }));
        return true;
      } else {
        setState(prev => ({
          ...prev,
          error: response.message || 'Operation failed',
          isSubmitting: false,
        }));
        return false;
      }
    } catch (error: any) {
      // ⚠️ CRITICAL: Always show message in toast AND field errors under inputs
      const errorMessage = error.response?.message || error.message || 'Operation failed';
      const fieldErrors = error.response?.errors || null;

      setState(prev => ({
        ...prev,
        error: errorMessage,           // ✅ ALWAYS set message for toast
        validationErrors: fieldErrors, // ✅ Set field errors (can be null)
        isSubmitting: false,
      }));

      return false;
    }
  }, [repository]);

  // ... rest of ViewModel
}
```

#### **3. Component Error Display Pattern**

```typescript
// Location: app/[role]/[feature]/page.tsx

export default function FeaturePage() {
  const { state, submitForm, clearError } = useFeatureViewModel();
  const isRTL = locale === 'ar';

  // Helper function to get field error
  const getFieldError = (fieldName: string): string | null => {
    if (!state.validationErrors) return null;
    const errors = state.validationErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : null;
  };

  // Display toast for general errors
  // ⚠️ CRITICAL: ALWAYS show toast when error exists, regardless of validationErrors
  // The toast shows the general message, field errors are shown under inputs separately
  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  // Display toast for success
  useEffect(() => {
    if (state.success) {
      toast.success(isRTL ? 'تمت العملية بنجاح' : 'Operation successful');
    }
  }, [state.success, isRTL]);

  return (
    <form onSubmit={handleSubmit}>
      {/* Field with error display */}
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={formData.username}
          onChange={(e) => setUsername(e.target.value)}
          className={cn("rounded-xl", getFieldError('username') && "border-red-500")}
        />
        {getFieldError('username') && (
          <p className="text-sm text-red-600 font-medium">{getFieldError('username')}</p>
        )}
      </div>

      {/* Submit button with loading state */}
      <Button
        type="submit"
        disabled={state.isSubmitting}
        className="rounded-xl"
      >
        {state.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {state.isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  );
}
```

#### **❌ CRITICAL ANTI-PATTERNS (DO NOT DO THIS)**

**WRONG Pattern #1: Conditional Toast Display**
```typescript
// ❌ WRONG: Only showing toast when there are NO validation errors
useEffect(() => {
  if (state.error && !state.validationErrors) {
    toast.error(state.error);
  }
}, [state.error, state.validationErrors]);

// Why this is WRONG:
// - User sees field errors but no toast notification
// - General error message is hidden
// - User doesn't know the operation failed
```

**WRONG Pattern #2: Extracting Errors from Wrong Field**
```typescript
// ❌ WRONG: Extracting from 'data' field instead of 'errors'
if (!resp.ok) {
  return NextResponse.json({
    code: data?.code || resp.status,
    message: data?.message || 'Failed',
    errors: data?.data || null,  // ❌ WRONG! Should be data?.errors
    data: null
  }, { status: resp.status })
}
```

**WRONG Pattern #3: Status Code Filtering**
```typescript
// ❌ WRONG: Only extracting errors for 422 status
const fieldErrors = (resp.status === 422 && data?.errors) ? data.errors : null;
// Why this is WRONG: Laravel can return errors with other status codes too
```

**✅ CORRECT Pattern Summary:**
```typescript
// API Route: Always forward both fields
errors: data?.errors || null,  // ✅ From 'errors' field
message: data?.message || 'Failed',  // ✅ From 'message' field

// Component: Always show both
// 1. Toast for general message (ALWAYS)
if (state.error) {
  toast.error(state.error);
}

// 2. Field errors under inputs (when they exist)
{getFieldError('field_name') && (
  <p className="text-sm text-red-600">{getFieldError('field_name')}</p>
)}
```

#### **4. Error Response Structure**

```typescript
// Standard error response from Next.js API route
{
  "code": 422,
  "message": "الحقل اسم المستخدم مأخوذ من قبل",  // Shown in toast
  "errors": {                                       // Shown under fields
    "username": ["اسم المستخدم موجود بالفعل"],
    "email": ["البريد الإلكتروني غير صالح"]
  },
  "data": null
}
```

#### **5. Complete Error Handling Checklist**

**API Route:**
- [ ] Forward both `message` and `errors` fields from Laravel
- [ ] ⚠️ **CRITICAL**: Extract errors from `data?.errors` NOT `data?.data`
- [ ] Use consistent response structure: `{ code, message, errors, data }`
- [ ] Set appropriate HTTP status codes
- [ ] Don't filter errors by status code - always forward if present

**API Client:**
- [ ] Preserve complete error response structure
- [ ] Attach response data to error object as `error.response`
- [ ] Include both `message` and `errors` in error.response
- [ ] Throw error with message for backwards compatibility

**ViewModel:**
- [ ] Separate state for `error` (toast) and `validationErrors` (fields)
- [ ] ⚠️ **CRITICAL**: Always set BOTH `error` and `validationErrors` in catch block
- [ ] Extract from `error.response?.message` and `error.response?.errors`
- [ ] Never conditionally set one based on the other

**Component:**
- [ ] Create `getFieldError` helper function
- [ ] ⚠️ **CRITICAL**: Show toast for `state.error` ALWAYS (don't check validationErrors)
- [ ] Show field errors under inputs using `getFieldError`
- [ ] Apply error styling (red border) to inputs with errors
- [ ] Clear errors before new submission
- [ ] Use `e.stopPropagation()` if form is nested inside another form

---

#### **Step B3: Add Repository Method**
```typescript
// Location: src/core/repositories/admin.repository.ts

export class AdminRepository {
  // ... existing methods

  // ⚠️ CRITICAL: Call Next.js API route, not Laravel directly
  async getCompanies(params?: CompaniesQueryParams): Promise<CompaniesApiResponse> {
    return apiClient.get<CompaniesApiResponse>('/api/admin/companies', { params });
  }
}
```

**✅ Repository Method Checklist:**
- [ ] Added to existing repository file (never create new file)
- [ ] Calls Next.js API route (`/api/...`)
- [ ] Correct HTTP method (GET/POST/PUT/DELETE)
- [ ] Type-safe request and response
- [ ] Params passed correctly

#### **Step B4: Create ViewModel**
```typescript
// Location: app/admin/companies/viewmodels/companies.viewmodel.ts
import { useState, useCallback, useMemo } from 'react';
import { useAdminRepository } from '@/src/core/repositories';
import type { Company, CompaniesQueryParams } from '@/src/core/types/admin/companies';

interface CompaniesState {
  companies: Company[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface IAdminCompaniesViewModel {
  state: CompaniesState;
  loadCompanies: (params?: CompaniesQueryParams) => Promise<void>;
  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
  clearError: () => void;
  hasData: boolean;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function useAdminCompaniesViewModel(): IAdminCompaniesViewModel {
  const repository = useAdminRepository();

  const [state, setState] = useState<CompaniesState>({
    companies: [],
    isLoading: false,
    error: null,
    currentPage: 1,
    lastPage: 1,
    perPage: 50,
    total: 0,
  });

  const loadCompanies = useCallback(async (params?: CompaniesQueryParams) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await repository.getCompanies(params);

      // ⚠️ CRITICAL: Check for 'code' field, not 'success'
      if (response.code === 200 && response.data) {
        setState(prev => ({
          ...prev,
          companies: response.data.data,
          currentPage: response.data.current_page,
          lastPage: response.data.last_page,
          perPage: response.data.per_page,
          total: response.data.total,
          isLoading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.message || 'Failed to load companies',
          isLoading: false,
        }));
      }
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to load companies',
        isLoading: false,
      }));
    }
  }, [repository]);

  const setPage = useCallback((page: number) => {
    setState(prev => ({ ...prev, currentPage: page }));
  }, []);

  const setPerPage = useCallback((perPage: number) => {
    setState(prev => ({ ...prev, perPage, currentPage: 1 }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // ⚠️ CRITICAL: Wrap return in useMemo to prevent re-renders
  return useMemo(() => ({
    state,
    loadCompanies,
    setPage,
    setPerPage,
    clearError,
    // Computed properties
    hasData: state.companies.length > 0,
    hasNextPage: state.currentPage < state.lastPage,
    hasPrevPage: state.currentPage > 1,
  }), [state, loadCompanies, setPage, setPerPage, clearError]);
}
```

**✅ ViewModel Checklist:**
- [ ] Located in `app/[role]/[feature]/viewmodels/`
- [ ] Imports repository using absolute path
- [ ] State interface includes all UI needs
- [ ] Loading/error states managed
- [ ] Checks `response.code === 200` (not success boolean)
- [ ] Callbacks wrapped in `useCallback`
- [ ] Return wrapped in `useMemo`
- [ ] Exports interface for type safety

#### **Step B5: Create ViewModel Index**
```typescript
// Location: app/admin/companies/viewmodels/index.ts
export { useAdminCompaniesViewModel } from './companies.viewmodel';
export type { IAdminCompaniesViewModel } from './companies.viewmodel';
```

#### **Step B6: Implement Component**
```typescript
// Location: app/admin/companies/page.tsx
"use client"

import { useState, useEffect } from 'react'
import { useAdminCompaniesViewModel } from './viewmodels'
import CompaniesTable from './components/CompaniesTable'

export default function CompaniesPage() {
  const [query, setQuery] = useState("")
  const [pageSize, setPageSize] = useState("50")

  const {
    state,
    loadCompanies,
    setPage,
    setPerPage,
  } = useAdminCompaniesViewModel()

  // Initial load
  useEffect(() => {
    loadCompanies({ page: 1, per_page: Number.parseInt(pageSize, 10) })
  }, []) // ⚠️ Empty deps - only run once

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadCompanies({
        page: 1,
        per_page: Number.parseInt(pageSize, 10),
        query: query || undefined
      })
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [query, pageSize, loadCompanies])

  return (
    <div>
      {/* Search and filters */}
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {/* Data table */}
      <CompaniesTable
        companies={state.companies}
        isLoading={state.isLoading}
        error={state.error}
        currentPage={state.currentPage}
        lastPage={state.lastPage}
        onPageChange={(page) => {
          setPage(page)
          loadCompanies({ page, per_page: Number.parseInt(pageSize, 10) })
        }}
      />
    </div>
  )
}
```

**✅ Component Checklist:**
- [ ] "use client" directive (for client components)
- [ ] Imports ViewModel from relative path (`./viewmodels`)
- [ ] Debounced search implementation
- [ ] Proper useEffect dependencies
- [ ] Loading/error states displayed
- [ ] Pagination handlers

#### **Step B7: Test & Verify**
```bash
# 1. Check browser network tab
# Look for: GET /api/admin/companies?page=1&per_page=50
# Should return: { code: 200, message: "...", data: {...} }

# 2. Verify actual Laravel call in terminal logs
# Should show: GET https://api.2pmsuite.com/api/v1/admin/companies?page=1&per_page=50

# 3. Test error scenarios
# - Try without auth (should show 401)
# - Try with wrong role (should show 403)
# - Try invalid params (should show validation errors)
```

**✅ Testing Checklist:**
- [ ] Data loads successfully
- [ ] Search/filter works
- [ ] Pagination works
- [ ] Loading states display
- [ ] Error states display
- [ ] No console errors
- [ ] Network requests correct
- [ ] Response structure matches types

---

## ⚠️ COMMON PITFALLS & SOLUTIONS

> **This section documents real issues encountered during development and their solutions.**

### **🔴 PITFALL #1: URL Path Duplication**

**Symptom:** 404 error with doubled path like `/api/v1/admin/v3/admin/companies/`

**Example Error:**
```
GET /admin/v3/admin/companies?page=1&per_page=50 404 in 83ms
The route admin/api/v3/admin/v3/admin/companies could not be found
```

**Root Cause:**
```typescript
// ❌ WRONG: Laravel doc shows /admin/v3/admin/companies/
// But BASE_URL already contains /api/v1
const apiUrl = `${API_CONFIG.BASE_URL}/admin/v3/admin/companies/`
// Results in: https://api.2pmsuite.com/api/v1/admin/v3/admin/companies/ ❌
```

**✅ Solution:**
```typescript
// Strip the /admin/v3 prefix from Laravel endpoint
// Laravel doc: /admin/v3/admin/companies/
// Use in code: /admin/companies/
const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/`
// Results in: https://api.2pmsuite.com/api/v1/admin/companies/ ✅
```

**Prevention Rule:**
```
1. BASE_URL = https://api.2pmsuite.com/api/v1
2. Laravel doc endpoint = /admin/v3/admin/companies/
3. Remove the /admin/v3 prefix → /admin/companies/
4. Final URL = BASE_URL + endpoint
```

---

### **🔴 PITFALL #2: Missing Response 'code' Field**

**Symptom:** Data loads successfully but shows as error: "Data retrieved successfully!"

**Example:**
```typescript
// Browser console shows:
// error: "تم استرجاع الشركات بنجاح" (Success message in error field!)
```

**Root Cause:**
```typescript
// ❌ WRONG: Next.js API route returns Laravel response directly
const data = await resp.json()
return NextResponse.json(data)
// Laravel returns: { message: "...", data: {...} }
// Missing 'code' field causes ViewModel check to fail!
```

**ViewModel expects:**
```typescript
if (response.code === 200 && response.data) {
  // Success path
} else {
  setState({ error: response.message }) // ❌ Falls into error path!
}
```

**✅ Solution:**
```typescript
// Next.js API route must add 'code' field
const data = await resp.json()

// Add code field for ViewModel compatibility
return NextResponse.json({
  code: 200,                                    // ⚠️ CRITICAL
  message: data?.message || 'Success',
  data: data?.data || null
})
```

**Prevention Rule:**
```
All Next.js API route responses MUST include:
- code: number (HTTP status code)
- message: string
- data: any
```

---

### **🔴 PITFALL #3: Extracting Validation Errors from Wrong Field**

**Symptom:** Field-level validation errors don't appear under inputs, only toast shows general message

**Example serverFetch Log:**
```
serverFetch - response: {
  status: 422,
  body: {
    message: 'من فضلك راجع المعلومات المدخلة',
    errors: { car_number: ['رقم المركبة مطلوب'] }
  }
}
```

**Root Cause:**
```typescript
// ❌ WRONG: Extracting from 'data' field instead of 'errors'
if (!resp.ok) {
  return NextResponse.json({
    code: data?.code || resp.status,
    message: data?.message || 'Failed',
    errors: data?.data || null,  // ❌ WRONG! Laravel returns errors in 'errors' field
    data: null
  }, { status: resp.status })
}
```

**What happens:**
- ✅ Toast shows: "من فضلك راجع المعلومات المدخلة" (correct)
- ❌ Field error missing: No red text under input (wrong!)
- ❌ Input not highlighted: No red border (wrong!)

**✅ Solution:**
```typescript
// Extract from 'errors' field, NOT 'data' field
if (!resp.ok) {
  const data = await resp.json()

  return NextResponse.json({
    code: data?.code || resp.status,
    message: data?.message || 'Failed',
    errors: data?.errors || null,  // ✅ CORRECT: Extract from 'errors' field
    data: null
  }, { status: resp.status })
}
```

**Prevention Rule:**
```
Laravel Response Structure:
{
  message: "...",    // General error message → Goes to toast
  errors: {          // Field-specific errors → Goes under inputs
    field_name: ["error message"]
  }
}

Next.js API Route MUST:
1. Extract message from data?.message
2. Extract errors from data?.errors (NOT data?.data)
3. Forward both to frontend unchanged
```

**Component Checklist:**
- [ ] Toast shows general message (ALWAYS when state.error exists)
- [ ] Field errors appear as red text under inputs
- [ ] Inputs have red borders when errors exist
- [ ] Dialog stays open on error (doesn't close automatically)

---

### **🔴 PITFALL #4: Conditional Toast Display**

**Symptom:** Toast notification doesn't appear when there are validation errors

**Root Cause:**
```typescript
// ❌ WRONG: Only showing toast when there are NO validation errors
useEffect(() => {
  if (state.error && !state.validationErrors) {
    toast.error(state.error);
  }
}, [state.error, state.validationErrors]);
```

**What happens:**
- User sees red text under input field (correct)
- User doesn't see toast notification (wrong!)
- User doesn't know the operation failed
- Poor user experience

**✅ Solution:**
```typescript
// ALWAYS show toast when error exists, regardless of validationErrors
useEffect(() => {
  if (state.error) {
    toast.error(state.error);
  }
}, [state.error]);  // ✅ Only depend on state.error
```

**Prevention Rule:**
```
The application uses DUAL error display:
1. Toast notification → Shows 'message' field (ALWAYS)
2. Field errors → Shows 'errors' object (when present)

Both can exist simultaneously!
- Toast: "من فضلك راجع المعلومات المدخلة"
- Field: "رقم المركبة مطلوب"

Never conditionally show toast based on validationErrors presence!
```

---

### **🔴 PITFALL #5: Form Event Bubbling**

**Symptom:** Clicking submit in nested dialog triggers parent form validation

**Example:**
```
AddCarDialog (nested inside EditCategoryForm)
- User clicks "Add" button in dialog
- Car creation API called → Returns error
- ALSO triggers parent form validation
- Shows wrong error: "اسم التصنيف بالعربية مطلوب"
```

**Root Cause:**
```typescript
// Dialog form is nested inside parent form
// Submit event bubbles to parent form
<form onSubmit={handleSubmit}>  {/* Parent form */}
  <Dialog>
    <form onSubmit={handleDialogSubmit}>  {/* Dialog form */}
      <Button type="submit">Add</Button>  {/* Triggers BOTH forms! */}
    </form>
  </Dialog>
</form>
```

**✅ Solution:**
```typescript
// Add stopPropagation to prevent event bubbling
const handleDialogSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  e.stopPropagation()  // ⚠️ CRITICAL: Prevents parent form trigger

  // ... rest of submit logic
}
```

**Prevention Rule:**
```
When you have nested forms:
1. Always call e.preventDefault() (standard)
2. Always call e.stopPropagation() (prevents bubbling)
3. Test that parent form is NOT triggered
```

---

### **🔴 PITFALL #6: GET vs POST Method Mismatch**

**Symptom:** Laravel endpoint expects GET but receiving POST (or vice versa)

**Example:**
```typescript
// ❌ WRONG: Laravel expects GET but route uses POST
export async function POST(request: NextRequest) {
  const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/` // This is GET endpoint!
  const resp = await serverFetch(apiUrl, { method: 'POST' }) // ❌
}
```

**✅ Solution:**
```typescript
// Always match HTTP method with Laravel endpoint
export async function GET(request: NextRequest) {  // ✅ Match Laravel
  const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/`
  const resp = await serverFetch(apiUrl, { method: 'GET' })  // ✅
}
```

**Prevention Rule:**
```
1. Check Laravel API doc for HTTP method
2. Use same method in Next.js route export
3. Use same method in serverFetch call
```

---

### **🔴 PITFALL #7: Query Parameters Not Forwarded**

**Symptom:** Pagination/search doesn't work, always returns default data

**Root Cause:**
```typescript
// ❌ WRONG: Ignores query parameters from frontend
export async function GET(request: NextRequest) {
  const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/`
  // Missing query params! Always calls: /admin/companies/ with no params
}
```

**✅ Solution:**
```typescript
export async function GET(request: NextRequest) {
  // Extract ALL query parameters
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('query')
  const page = searchParams.get('page')
  const per_page = searchParams.get('per_page')

  // Build query string
  const queryParams = new URLSearchParams()
  if (query) queryParams.append('query', query)
  if (page) queryParams.append('page', page)
  if (per_page) queryParams.append('per_page', per_page)

  const queryString = queryParams.toString()
  const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/${queryString ? `?${queryString}` : ''}`
}
```

**Prevention Rule:**
```
For GET requests with query params:
1. Extract params from request.nextUrl.searchParams
2. Build new URLSearchParams for Laravel
3. Append to API URL with ? prefix
```

---

### **🔴 PITFALL #8: Repository Calling Wrong Endpoint**

**Symptom:** Repository tries to call Laravel directly instead of Next.js API route

**Example:**
```typescript
// ❌ WRONG: Calls Laravel endpoint directly
async getCompanies(params?: CompaniesQueryParams): Promise<CompaniesApiResponse> {
  return apiClient.get<CompaniesApiResponse>('/admin/companies/', { params });
  // apiClient has empty baseURL, this won't work!
}
```

**✅ Solution:**
```typescript
// Call Next.js API route (starts with /api/)
async getCompanies(params?: CompaniesQueryParams): Promise<CompaniesApiResponse> {
  return apiClient.get<CompaniesApiResponse>('/api/admin/companies', { params });
  //                                          ^^^^^ Add /api/ prefix
}
```

**Prevention Rule:**
```
Repository endpoints MUST start with /api/
- ✅ /api/admin/companies
- ✅ /api/company/analytics
- ✅ /api/agent/bookings
- ❌ /admin/companies (missing /api/)
```

---

### **🔴 PITFALL #9: Laravel PUT Method with FormData**

**Symptom:** PUT requests with file uploads fail or return 405 Method Not Allowed

**Root Cause:**
Laravel and most web frameworks don't support file uploads with PUT/PATCH methods directly due to HTTP protocol limitations. Browsers can only send files via POST.

**Example Error:**
```typescript
// ❌ WRONG: Sending FormData with PUT method
const formData = new FormData();
formData.append('name', 'Company Name');
formData.append('image', imageFile);

const response = await fetch('/api/admin/companies/1', {
  method: 'PUT',
  body: formData  // This won't work for file uploads!
});
```

**✅ Solution: Use Method Spoofing**

Laravel requires you to:
1. Send the request as **POST**
2. Add `_method=PUT` field to FormData

```typescript
// ✅ CORRECT: Method spoofing for Laravel
const formData = new FormData();
formData.append('_method', 'PUT');  // ⚠️ CRITICAL: Tell Laravel this is PUT
formData.append('name', 'Company Name');
formData.append('image', imageFile);

const response = await serverFetch(apiUrl, {
  method: 'POST',  // Send as POST
  body: formData
});
```

**Repository Pattern:**
```typescript
// ✅ CORRECT: Repository method for update with files
async updateCompany(companyId: number, formData: FormData): Promise<UpdateCompanyResponse> {
  // Add _method field for Laravel method spoofing
  formData.append('_method', 'PUT');

  // Send as POST to Next.js API route
  return apiClient.post<UpdateCompanyResponse>(
    `/api/admin/companies/${companyId}`,
    formData
  );
}
```

**Next.js API Route Pattern:**
```typescript
// app/api/admin/companies/[id]/route.ts

// ✅ CORRECT: Handle POST with _method=PUT
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const formData = await request.formData();
  const method = formData.get('_method');

  // Check if this is actually a PUT request via method spoofing
  if (method === 'PUT') {
    // Handle update logic
    const { id } = await params;

    // Create new FormData for Laravel (keep _method field)
    const laravelFormData = new FormData();
    formData.forEach((value, key) => {
      laravelFormData.append(key, value);
    });

    const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/${id}`;
    const resp = await serverFetch(apiUrl, {
      method: 'POST',  // Send as POST to Laravel
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Language': language,
      },
      body: laravelFormData  // Includes _method=PUT
    });
  }
}
```

**Prevention Rule:**
```
For Laravel endpoints that accept file uploads:
1. PUT/PATCH with files: Use POST + _method field
2. PUT/PATCH without files: Can use actual PUT method with JSON
3. Always check Laravel API docs for Content-Type requirements
```

**When to Use Method Spoofing:**
- ✅ **UPDATE with file upload** (image, PDF, etc.)
- ✅ **DELETE with FormData** (rare, but possible)
- ❌ **UPDATE with JSON only** (use real PUT method)
- ❌ **CREATE operations** (use real POST method)

---

### **🔴 PITFALL #10: Infinite Re-render Loop**

**Symptom:** Browser freezes, React DevTools shows thousands of renders

**Root Cause:**
```typescript
// ❌ WRONG: Missing dependency or wrong dependency
useEffect(() => {
  loadCompanies()
}, [loadCompanies]) // ❌ loadCompanies changes every render!

// OR

useEffect(() => {
  loadCompanies()
}, []) // ❌ ESLint warning, and loadCompanies might be stale
```

**✅ Solution:**
```typescript
// Option 1: Empty deps for initial load only
useEffect(() => {
  loadCompanies({ page: 1, per_page: 50 })
}, []) // ✅ Runs once on mount

// Option 2: Depend on primitive values only
useEffect(() => {
  loadCompanies({ page, per_page: pageSize })
}, [page, pageSize]) // ✅ Only primitives in deps
```

**Prevention Rule:**
```
useEffect dependencies:
- ✅ Primitive values (string, number, boolean)
- ✅ Empty array [] for one-time execution
- ❌ NEVER: Functions, objects, or arrays
- ❌ NEVER: Repository or ViewModel instances
```

---

## 🏗️ LAYER ARCHITECTURE RULES

> **Complete architecture including Next.js API Route layer**

### **COMPLETE DATA FLOW**

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                          │
├─────────────────────────────────────────────────────────────────────┤
│  1. VIEW LAYER (React Component)                                   │
│     Location: app/[role]/[feature]/page.tsx                        │
│     Role: UI rendering, user interaction                           │
│     ↓ calls                                                         │
│  2. VIEWMODEL LAYER (Business Logic)                               │
│     Location: app/[role]/[feature]/viewmodels/[feature].viewmodel.ts│
│     Role: State management, business logic                         │
│     ↓ calls                                                         │
│  3. REPOSITORY LAYER (Data Access)                                 │
│     Location: src/core/repositories/[role].repository.ts           │
│     Role: API abstraction                                          │
│     ↓ calls                                                         │
│  4. API CLIENT LAYER (HTTP Client)                                 │
│     Location: src/core/api-client.ts                               │
│     Role: HTTP requests (fetch wrapper)                            │
│     ↓ calls                                                         │
├─────────────────────────────────────────────────────────────────────┤
│                      BACKEND PROXY (Next.js)                        │
├─────────────────────────────────────────────────────────────────────┤
│  5. NEXT.JS API ROUTE LAYER (Server-side Proxy)                   │
│     Location: app/api/[role]/[feature]/route.ts                   │
│     Role: Auth validation, request forwarding, response transform  │
│     ↓ calls                                                         │
├─────────────────────────────────────────────────────────────────────┤
│                      BACKEND API (Laravel)                          │
├─────────────────────────────────────────────────────────────────────┤
│  6. LARAVEL API                                                     │
│     URL: https://api.2pmsuite.com/api/v1/...              │
│     Role: Business logic, database access                          │
└─────────────────────────────────────────────────────────────────────┘
```

### **1. VIEW LAYER (React Components)**
**Location**: `app/[route]/page.tsx` or component files

```typescript
// ✅ CORRECT: View only handles UI
export function CompanyAnalyticsPage() {
  const { state, loadAnalytics, refreshAnalytics } = useCompanyAnalyticsViewModel();
  const { analyticsData, isLoading, error } = state;
  
  return (
    <div>
      {isLoading && <AnalyticsShimmer />}
      {error && <ErrorAlert message={error} />}
      {analyticsData && <AnalyticsChart data={analyticsData} />}
      <Button onClick={() => loadAnalytics(filters)}>Refresh</Button>
    </div>
  );
}
```

**✅ ALLOWED:**
- UI rendering and user interactions
- Calling ViewModel methods
- Local UI state (form inputs, modals)

**❌ FORBIDDEN:**
- API calls or business logic
- Data transformation
- Complex state management

### **2. VIEWMODEL LAYER (Business Logic)**
**Location**: `app/[role]/[feature]/viewmodels/[feature].viewmodel.ts`

```typescript
// ✅ CORRECT: ViewModel handles business logic
// Location: app/company/analytics/viewmodels/analytics.viewmodel.ts
import { useCompanyRepository } from '@/src/core/repositories';

export function useCompanyAnalyticsViewModel(): ICompanyAnalyticsViewModel {
  const repository = useCompanyRepository();
  const [state, setState] = useState<AnalyticsState>({
    analyticsData: null,
    isLoading: false,
    error: null,
  });

  const loadAnalytics = useCallback(async (request: AnalyticsRequest) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await repository.getAnalytics(request);
      setState(prev => ({ 
        ...prev, 
        analyticsData: response, 
        isLoading: false 
      }));
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        error: error.message, 
        isLoading: false 
      }));
    }
  }, [repository]);

  return useMemo(() => ({
    state,
    loadAnalytics,
    refreshAnalytics: () => loadAnalytics(lastRequest),
    clearError: () => setState(prev => ({ ...prev, error: null })),
    // Computed properties
    hasData: state.analyticsData !== null,
    totalRevenue: state.analyticsData?.revenue || 0,
  }), [state, loadAnalytics]);
}
```

**✅ ALLOWED:**
- All business logic and validation
- State management (loading, error, data)
- Data transformation for UI
- Computed properties
- Repository method calls

**❌ FORBIDDEN:**
- Direct API calls
- UI rendering logic
- DOM manipulation

### **3. REPOSITORY LAYER (Data Access)**
**Location**: `src/core/repositories/[role].repository.ts`

```typescript
// ✅ CORRECT: Repository handles API calls for entire role
export class CompanyRepository {
  // ✅ All company-related API calls in one file
  async getAnalytics(request: CompanyAnalyticsRequest): Promise<CompanyAnalyticsResponse> {
    return apiClient.post<CompanyAnalyticsResponse>('/api/company/analytics', request);
  }

  async getWashRecords(request: CompanyWashRecordsRequest): Promise<CompanyWashRecordsResponse> {
    return apiClient.post<CompanyWashRecordsResponse>('/api/company/wash-records', request);
  }

  async exportWashRecordsPDF(request: CompanyWashRecordsReportRequest): Promise<Blob> {
    return apiClient.post<Blob>('/api/company/wash-records-report-pdf', request, {
      responseType: 'blob'
    });
  }
}

export function useCompanyRepository(): CompanyRepository {
  return useMemo(() => new CompanyRepository(), []);
}
```

**✅ ALLOWED:**
- HTTP requests via apiClient
- URL construction and parameters
- Response type definitions
- Error propagation

**❌ FORBIDDEN:**
- Business logic or validation
- State management
- Data transformation (except basic serialization)

---

## 🎯 ZUSTAND STATE MANAGEMENT

> **Zustand is a lightweight state management library for cross-page client-side state persistence**

### **📦 What is Zustand?**

Zustand is a **minimal state management library** (~1KB) that provides:
- **Global state** accessible across components
- **SessionStorage/LocalStorage persistence** for data retention
- **TypeScript support** with full type safety
- **SSR compatibility** with Next.js 15 App Router
- **Zero boilerplate** compared to Redux/Context API

**Package**: `npm install zustand` (v5.0.8+)

**Official Docs**: https://zustand.docs.pmnd.rs/

---

### **🎯 When to Use Zustand**

Zustand is **NOT a replacement** for ViewModels, Repositories, or local state. It's a **specialized tool** for specific use cases.

#### **✅ USE Zustand For:**

1. **Cross-Page Navigation Data**
   ```typescript
   // Example: Passing branch data from list → details page
   // WITHOUT URL parameters, stored in sessionStorage
   ```

2. **Temporary Session State**
   ```typescript
   // User selections that persist across navigation
   // Selected filters, wizard state, multi-step forms
   ```

3. **Global UI State**
   ```typescript
   // Theme preferences, sidebar state, language settings
   // Toast notification queue, modal stack
   ```

4. **Client-Side Cache**
   ```typescript
   // Frequently accessed data (categories, lookups)
   // Recently viewed items, breadcrumb trail
   ```

#### **❌ DO NOT Use Zustand For:**

1. **Feature-Specific Business Logic** → Use **ViewModels**
   ```typescript
   // ❌ WRONG: Creating store for cars list with loading/error/pagination
   // ✅ CORRECT: Use useBranchCarsViewModel()
   ```

2. **API Data Fetching** → Use **Repositories**
   ```typescript
   // ❌ WRONG: Calling API directly from Zustand store
   // ✅ CORRECT: Use repository methods
   ```

3. **Simple Component UI State** → Use **useState**
   ```typescript
   // ❌ WRONG: Dialog open/close, form input values
   // ✅ CORRECT: const [isOpen, setIsOpen] = useState(false)
   ```

---

### **🏗️ Architecture Position**

Zustand is a **separate layer** alongside ViewModels, NOT a replacement:

```
┌─────────────────────────────────────────────────────────┐
│                  CLIENT-SIDE LAYERS                     │
├─────────────────────────────────────────────────────────┤
│  VIEW (page.tsx)                                        │
│    ↓ reads from                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   ZUSTAND    │  │  VIEWMODEL   │  │  LOCAL STATE │ │
│  │  (cross-page)│  │ (business)   │  │   (simple)   │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                          ↓                              │
│                    REPOSITORY                           │
│                          ↓                              │
│                    API CLIENT                           │
└─────────────────────────────────────────────────────────┘
```

**All three coexist:**
- **Zustand**: Cross-page state persistence
- **ViewModel**: Feature-specific business logic + state
- **Local State**: Simple UI state

---

### **📁 File Structure**

```
src/
└── stores/                           # Zustand stores directory
    ├── branch-navigation.store.ts    # Navigation data store
    ├── user-preferences.store.ts     # User settings store (example)
    └── index.ts                      # Centralized exports
```

**Naming Convention**: `[feature]-[purpose].store.ts`

**Examples**:
- `branch-navigation.store.ts` - Branch selection for navigation
- `theme-preferences.store.ts` - Dark/light theme state
- `filter-state.store.ts` - Global filter selections

---

### **🛠️ Implementation Guide**

#### **Step 1: Create Store File**

```typescript
// src/stores/branch-navigation.store.ts
"use client"

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// 1. Define data interface
export interface BranchNavigationData {
  id: number
  name: string
  username: string
  assigned_cars_count: number
  is_enabled: boolean
}

// 2. Define store state and actions
interface BranchNavigationState {
  selectedBranch: BranchNavigationData | null
  setSelectedBranch: (branch: BranchNavigationData) => void
  clearSelectedBranch: () => void
}

// 3. Create store with persistence
export const useBranchNavigationStore = create<BranchNavigationState>()(
  persist(
    (set) => ({
      // Initial state
      selectedBranch: null,

      // Actions
      setSelectedBranch: (branch) => set({ selectedBranch: branch }),
      clearSelectedBranch: () => set({ selectedBranch: null }),
    }),
    {
      name: 'branch-navigation-storage',    // sessionStorage key
      storage: createJSONStorage(() => sessionStorage), // Use sessionStorage
      skipHydration: true,                   // Prevent SSR hydration errors
    }
  )
)
```

#### **Step 2: Export from Index**

```typescript
// src/stores/index.ts
export { useBranchNavigationStore } from './branch-navigation.store'
export type { BranchNavigationData } from './branch-navigation.store'
```

#### **Step 3: Use in Source Component (Set Data)**

```typescript
// app/company/branches/components/BranchesTable.tsx
"use client"

import { useBranchNavigationStore } from '@/src/stores'
import { useEffect } from 'react'

export default function BranchesTable() {
  // Get store action
  const setSelectedBranch = useBranchNavigationStore((state) => state.setSelectedBranch)

  // Rehydrate on mount (CRITICAL for SSR)
  useEffect(() => {
    useBranchNavigationStore.persist.rehydrate()
  }, [])

  const handleViewCars = (branch: Branch) => {
    // Store data before navigation
    setSelectedBranch({
      id: branch.id,
      name: branch.name,
      username: branch.username,
      assigned_cars_count: branch.assigned_cars_count,
      is_enabled: branch.is_enabled,
    })

    // Navigate
    window.location.href = `/company/branch/${branch.id}/cars`
  }

  return (
    <button onClick={() => handleViewCars(branch)}>View Cars</button>
  )
}
```

#### **Step 4: Use in Destination Component (Read Data)**

```typescript
// app/company/branch/[id]/cars/page.tsx
"use client"

import { useBranchNavigationStore } from '@/src/stores'
import { useState, useEffect } from 'react'

export default function BranchCarsPage() {
  // Get store data (selective subscription)
  const selectedBranch = useBranchNavigationStore((state) => state.selectedBranch)
  const [branchName, setBranchName] = useState<string>('')

  // Rehydrate on mount (CRITICAL for SSR)
  useEffect(() => {
    useBranchNavigationStore.persist.rehydrate()
  }, [])

  // Set branch name from store
  useEffect(() => {
    if (selectedBranch?.name) {
      setBranchName(selectedBranch.name)
    } else if (branchId) {
      setBranchName(`Branch ${branchId}`)
    }
  }, [selectedBranch?.name, branchId])

  return <h1>{branchName}</h1>
}
```

---

### **⚠️ CRITICAL: SSR Compatibility**

**ALWAYS follow these rules for Next.js 15 App Router:**

#### **1. Use "use client" Directive**
```typescript
"use client" // REQUIRED at top of store file
import { create } from 'zustand'
```

#### **2. Enable skipHydration**
```typescript
{
  name: 'store-key',
  storage: createJSONStorage(() => sessionStorage),
  skipHydration: true, // CRITICAL: Prevents hydration errors
}
```

#### **3. Manual Rehydration in useEffect**
```typescript
// ALWAYS rehydrate on component mount
useEffect(() => {
  useBranchNavigationStore.persist.rehydrate()
}, []) // Empty deps - run once only
```

#### **4. Separate useEffect for Data Updates**
```typescript
// ❌ WRONG: Causes infinite loop
useEffect(() => {
  store.persist.rehydrate()
  setBranchName(selectedBranch?.name)
}, [selectedBranch]) // selectedBranch object in deps

// ✅ CORRECT: Separate effects, primitive deps
useEffect(() => {
  store.persist.rehydrate()
}, [])

useEffect(() => {
  if (selectedBranch?.name) {
    setBranchName(selectedBranch.name)
  }
}, [selectedBranch?.name]) // Only primitive value in deps
```

---

### **🎨 Best Practices**

#### **1. Selective Subscriptions**

```typescript
// ✅ GOOD: Only subscribes to specific field
const branchName = useBranchNavigationStore((state) => state.selectedBranch?.name)

// ❌ BAD: Subscribes to entire store
const store = useBranchNavigationStore()
```

#### **2. SessionStorage vs LocalStorage**

```typescript
// ✅ Use sessionStorage for navigation data (clears on tab close)
storage: createJSONStorage(() => sessionStorage)

// ⚠️ Use localStorage for user preferences (persists forever)
storage: createJSONStorage(() => localStorage)
```

#### **3. TypeScript Type Safety**

```typescript
// ✅ Always export interfaces
export interface BranchNavigationData { ... }

// ✅ Use typed create
create<BranchNavigationState>()

// ✅ Type action parameters
setSelectedBranch: (branch: BranchNavigationData) => void
```

#### **4. Clean Up (Optional)**

```typescript
// Optional: Clear store data on unmount
useEffect(() => {
  return () => {
    clearSelectedBranch() // Cleanup function
  }
}, [clearSelectedBranch])
```

---

### **📊 Decision Matrix: When to Use What**

| Scenario | Use This | Reason |
|----------|----------|--------|
| Passing data between pages | **Zustand** | Avoids URL parameters, session-based |
| List page with pagination/filters | **ViewModel** | Feature-specific business logic |
| Fetching cars from API | **Repository** | API data access layer |
| Dialog open/close state | **useState** | Simple local UI state |
| Theme dark/light preference | **Zustand** | Global app-wide state |
| Form input values | **useState** or **react-hook-form** | Local form state |
| Loading/error states for API | **ViewModel** | Business logic layer |
| Recently viewed items | **Zustand** | Cross-page cache |

---

### **🚨 Common Pitfalls**

#### **Pitfall #1: Using Entire Object in Dependencies**

```typescript
// ❌ WRONG: Causes infinite re-renders
useEffect(() => {
  setBranchName(selectedBranch?.name)
}, [selectedBranch]) // Object reference changes every render

// ✅ CORRECT: Use primitive value
useEffect(() => {
  if (selectedBranch?.name) {
    setBranchName(selectedBranch.name)
  }
}, [selectedBranch?.name]) // Only string in deps
```

#### **Pitfall #2: Forgetting Rehydration**

```typescript
// ❌ WRONG: Store data won't load
export default function Page() {
  const data = useBranchNavigationStore((state) => state.selectedBranch)
  return <div>{data?.name}</div> // Always null!
}

// ✅ CORRECT: Rehydrate on mount
export default function Page() {
  const data = useBranchNavigationStore((state) => state.selectedBranch)

  useEffect(() => {
    useBranchNavigationStore.persist.rehydrate()
  }, [])

  return <div>{data?.name}</div>
}
```

#### **Pitfall #3: Mixing Concerns**

```typescript
// ❌ WRONG: Business logic in Zustand store
const useCarStore = create((set) => ({
  cars: [],
  isLoading: false,
  loadCars: async (branchId) => {
    set({ isLoading: true })
    const cars = await api.getCars(branchId) // Business logic!
    set({ cars, isLoading: false })
  }
}))

// ✅ CORRECT: Business logic in ViewModel
export function useBranchCarsViewModel() {
  const repository = useCompanyRepository()

  const loadCars = useCallback(async (branchId) => {
    setState(prev => ({ ...prev, isLoading: true }))
    const response = await repository.getBranchCars(branchId)
    setState(prev => ({ ...prev, cars: response.data, isLoading: false }))
  }, [repository])

  return { loadCars }
}
```

---

### **✅ Zustand Implementation Checklist**

When creating a new Zustand store:

**Store Creation:**
- [ ] File in `src/stores/` directory
- [ ] Named with pattern `[feature]-[purpose].store.ts`
- [ ] "use client" directive at top
- [ ] TypeScript interfaces exported
- [ ] Using `create<T>()()` pattern (double parentheses)
- [ ] SessionStorage persistence configured
- [ ] `skipHydration: true` enabled
- [ ] Exported from `src/stores/index.ts`

**Component Usage:**
- [ ] Imported from `@/src/stores`
- [ ] Selective subscription used (not entire store)
- [ ] Rehydration in useEffect with empty deps
- [ ] Primitive values in dependency arrays
- [ ] No business logic in components
- [ ] Proper cleanup (if needed)

**Testing:**
- [ ] Data persists across navigation
- [ ] Data clears on browser tab close (sessionStorage)
- [ ] No hydration errors in console
- [ ] No infinite re-render loops
- [ ] TypeScript types are correct

---

### **🔗 Integration with Existing Architecture**

**Zustand works ALONGSIDE ViewModels and Repositories:**

```typescript
// Complete example showing all three layers
export default function BranchCarsPage() {
  // 1. LOCAL STATE (simple UI)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // 2. ZUSTAND (cross-page data)
  const selectedBranch = useBranchNavigationStore(state => state.selectedBranch)

  // 3. VIEWMODEL (business logic)
  const {
    state,
    loadCars,
    handleSelectItem
  } = useBranchCarsViewModel()

  // All three work together harmoniously!
  return (
    <div>
      <h1>{selectedBranch?.name}</h1> {/* From Zustand */}
      <input
        value={searchQuery}           {/* Local state */}
        onChange={e => setSearchQuery(e.target.value)}
      />
      <BranchCarsTable
        cars={state.cars}              {/* From ViewModel */}
        isLoading={state.isLoading}
      />
    </div>
  )
}
```

---

## 📡 RESPONSE STRUCTURE REQUIREMENTS

> **All API responses must follow these standard formats for consistency across the application.**

### **STANDARD SUCCESS RESPONSE**

**Required for all Next.js API routes:**

```typescript
// TypeScript interface
interface StandardApiResponse<T> {
  code: number      // HTTP status code (200, 201, etc.)
  message: string   // User-friendly message (localized)
  data: T | null    // Response data or null on error
}

// Example success response
{
  "code": 200,
  "message": "Companies retrieved successfully",
  "data": {
    "data": [...],
    "current_page": 1,
    "last_page": 5,
    "per_page": 50,
    "total": 234
  }
}
```

### **STANDARD ERROR RESPONSE**

```typescript
// Error response structure
{
  "code": 400,                    // HTTP error code
  "message": "Validation failed", // Error message
  "data": {
    "query": ["The query must not be greater than 255 characters."],
    "per_page": ["The per page must be between 1 and 100."]
  }
}
```

### **PAGINATION RESPONSE STRUCTURE**

```typescript
interface PaginatedResponse<T> {
  data: T[]            // Array of items
  current_page: number // Current page number
  last_page: number    // Total pages
  per_page: number     // Items per page
  total: number        // Total item count
}

// Example
{
  "code": 200,
  "message": "Success",
  "data": {
    "data": [
      { "id": 1, "name": "Item 1" },
      { "id": 2, "name": "Item 2" }
    ],
    "current_page": 1,
    "last_page": 10,
    "per_page": 50,
    "total": 487
  }
}
```

### **RESPONSE TRANSFORMATION IN NEXT.JS API ROUTES**

**⚠️ CRITICAL**: Always transform Laravel responses to include `code` field

```typescript
// ❌ WRONG: Return Laravel response directly
const data = await resp.json()
return NextResponse.json(data)

// ✅ CORRECT: Transform to standard format
const data = await resp.json()

if (!resp.ok) {
  return NextResponse.json({
    code: data?.code || resp.status,
    message: data?.message || 'Request failed',
    data: data?.data || null
  }, { status: resp.status })
}

return NextResponse.json({
  code: 200,
  message: data?.message || 'Success',
  data: data?.data || null
})
```

### **TYPE DEFINITIONS REQUIREMENTS**

```typescript
// ✅ CORRECT: API response type with code field
export interface CompaniesApiResponse {
  code: number              // ⚠️ Required
  message: string
  data: CompaniesPaginatedData
}

// ❌ WRONG: Legacy format without code
export interface LegacyResponse {
  success: boolean          // Being phased out
  message: string
  data: any
}
```

### **VIEWMODEL RESPONSE HANDLING**

```typescript
// ✅ CORRECT: Check for code field
const response = await repository.getCompanies(params);

if (response.code === 200 && response.data) {
  // Success handling
  setState({ data: response.data, isLoading: false })
} else {
  // Error handling
  setState({ error: response.message, isLoading: false })
}

// ❌ WRONG: Check for success boolean
if (response.success && response.data) {  // Legacy pattern
  // This won't work with new responses!
}
```

---

## ✅ PRE-DEPLOYMENT CHECKLIST

> **Verify all these items before deploying or creating a pull request**

### **📋 CODE CHECKLIST**

#### **1. Type Definitions**
- [ ] All types match Laravel API documentation exactly
- [ ] Response types include `code`, `message`, `data` fields
- [ ] Nullable fields marked with `| null`
- [ ] Pagination structure includes all required fields
- [ ] Types exported from centralized location (`src/core/types/`)

#### **2. Next.js API Route**
- [ ] Auth validation implemented (token + role check)
- [ ] Query parameters extracted and forwarded correctly
- [ ] URL constructed without path duplication
- [ ] HTTP method matches Laravel endpoint (GET/POST/PUT/DELETE)
- [ ] Response includes `code` field
- [ ] Error responses include `code` field
- [ ] Language header forwarded to Laravel
- [ ] Proper status codes returned (401, 403, 404, 500, etc.)
- [ ] Try-catch error handling implemented
- [ ] Console logging for debugging

#### **3. Repository**
- [ ] Method added to existing repository file (not new file)
- [ ] Calls Next.js API route (path starts with `/api/`)
- [ ] HTTP method matches endpoint
- [ ] Type-safe request and response types
- [ ] Parameters passed correctly
- [ ] No business logic in repository

#### **4. ViewModel**
- [ ] Located in `app/[role]/[feature]/viewmodels/`
- [ ] Imports repository using absolute path
- [ ] State interface includes all UI needs
- [ ] Loading state managed (`isLoading`)
- [ ] Error state managed (`error`)
- [ ] Checks `response.code === 200` (not `success`)
- [ ] All callbacks wrapped in `useCallback`
- [ ] Return object wrapped in `useMemo`
- [ ] Interface exported for type safety
- [ ] Index file exports ViewModel and types

#### **5. Component**
- [ ] Imports ViewModel from relative path (`./viewmodels`)
- [ ] "use client" directive (if client component)
- [ ] Proper useEffect dependencies (primitives only)
- [ ] Debounced search (if applicable)
- [ ] Loading state displayed
- [ ] Error state displayed
- [ ] Empty state handled
- [ ] Pagination controls (if applicable)

### **🧪 TESTING CHECKLIST**

#### **1. Browser Network Tab**
- [ ] Request URL correct: `/api/admin/companies?page=1&per_page=50`
- [ ] Response includes `code` field
- [ ] Response structure matches TypeScript types
- [ ] Status codes correct (200 for success, 4xx/5xx for errors)
- [ ] No CORS errors
- [ ] No 404 errors

#### **2. Terminal Logs**
- [ ] Laravel URL logged correctly (no duplicate paths)
- [ ] Query parameters forwarded
- [ ] Authentication headers included
- [ ] Language header included
- [ ] No server errors

#### **3. Functionality Tests**
- [ ] Data loads successfully on page load
- [ ] Search/filter functionality works
- [ ] Pagination works (next/prev/specific page)
- [ ] Loading spinner shows during requests
- [ ] Error messages display when API fails
- [ ] Empty state displays when no data
- [ ] No console errors or warnings
- [ ] No infinite loops or excessive re-renders

#### **4. Error Scenario Tests**
- [ ] Logout and try to access (should show 401)
- [ ] Login as wrong role (should show 403)
- [ ] Invalid query parameters (should show validation errors)
- [ ] Network error handling (disconnect internet)
- [ ] Timeout handling (slow connection)

### **🔍 CODE QUALITY CHECKLIST**

- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No ESLint warnings
- [ ] No unused imports
- [ ] No console.log statements (use console.error for errors only)
- [ ] Meaningful variable names
- [ ] Code comments where needed
- [ ] No hardcoded values (use constants/env vars)
- [ ] Consistent code formatting

### **📚 DOCUMENTATION CHECKLIST**

- [ ] Translation keys added for new features (en.json, ar.json)
- [ ] **Arabic terminology verified** (use correct business terms)
- [ ] Complex logic has code comments
- [ ] API integration matches documentation

### **🌐 ARABIC TERMINOLOGY GUIDELINES**

**⚠️ CRITICAL: Always use correct Arabic business terminology**

Common terms to use consistently:

| English | ❌ Wrong Arabic | ✅ Correct Arabic |
|---------|----------------|------------------|
| Categories | الفئات | **التصنيفات** |
| Records | السجلات | **العمليات** |
| Vehicles | المركبات | المركبات ✅ |
| Wallet | المحفظة | المحفظة ✅ |
| Status | الحالة | الحالة ✅ |

**Important Notes:**
- Always verify Arabic terminology with existing translations in `messages/ar.json`
- Use business-appropriate formal Arabic, not literal translations
- Maintain consistency across all UI components
- When in doubt, check with existing similar features in the codebase

### **🚀 DEPLOYMENT CHECKLIST**

- [ ] Tested in development environment
- [ ] Tested with actual Laravel API (not mock data)
- [ ] Verified on different screen sizes (responsive)
- [ ] Tested RTL layout (if Arabic)
- [ ] Tested LTR layout (if English)
- [ ] No sensitive data logged
- [ ] Environment variables properly configured
- [ ] Build succeeds (`npm run build`)

---

## 📊 QUICK REFERENCE: URL CONSTRUCTION PATTERNS

### **URL CONSTRUCTION FORMULA**

```
Final URL = BASE_URL + Endpoint Path

Where:
- BASE_URL = https://api.2pmsuite.com/api/v1 (from env)
- Endpoint Path = Laravel endpoint with /admin/v3 prefix removed
```

### **CONVERSION TABLE**

| Laravel API Doc Endpoint | Remove Prefix | Use in Next.js Route | Final URL |
|-------------------------|---------------|---------------------|-----------|
| `/admin/v3/admin/companies/` | `/admin/v3` | `/admin/companies/` | `https://api.2pmsuite.com/api/v1/admin/companies/` |
| `/admin/v3/admin/users/` | `/admin/v3` | `/admin/users/` | `https://api.2pmsuite.com/api/v1/admin/users/` |
| `/admin/v3/company/analytics/` | `/admin/v3` | `/company/analytics/` | `https://api.2pmsuite.com/api/v1/company/analytics/` |
| `/admin/v3/agent/bookings/` | `/admin/v3` | `/agent/bookings/` | `https://api.2pmsuite.com/api/v1/agent/bookings/` |

### **REPOSITORY ENDPOINT PATTERNS**

| Role | Laravel Endpoint | Next.js API Route | Repository Call |
|------|-----------------|-------------------|-----------------|
| Admin | `/admin/v3/admin/companies/` | `app/api/admin/companies/route.ts` | `apiClient.get('/api/admin/companies')` |
| Company | `/admin/v3/company/analytics/` | `app/api/company/analytics/route.ts` | `apiClient.post('/api/company/analytics')` |
| Agent | `/admin/v3/agent/bookings/` | `app/api/agent/bookings/route.ts` | `apiClient.get('/api/agent/bookings')` |

### **STEP-BY-STEP URL CONSTRUCTION**

```typescript
// Given: Laravel doc says /admin/v3/admin/companies/

// Step 1: Identify BASE_URL from env
const BASE_URL = "https://api.2pmsuite.com/api/v1"

// Step 2: Remove /admin/v3 prefix from Laravel endpoint
// Before: /admin/v3/admin/companies/
// After:  /admin/companies/

// Step 3: Construct full URL in Next.js API route
const apiUrl = `${API_CONFIG.BASE_URL}/admin/companies/`

// Step 4: Add query parameters if needed
const queryString = "?page=1&per_page=50"
const finalUrl = `${apiUrl}${queryString}`

// Final result: https://api.2pmsuite.com/api/v1/admin/companies/?page=1&per_page=50
```

### **VERIFICATION COMMANDS**

```bash
# Check actual API call in browser network tab
# Should see: GET /api/admin/companies?page=1&per_page=50

# Check server logs for Laravel URL
# Should see: GET https://api.2pmsuite.com/api/v1/admin/companies/?page=1&per_page=50

# Test with curl (replace TOKEN)
curl -X GET "https://api.2pmsuite.com/api/v1/admin/companies/?page=1&per_page=50" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json" \
  -H "Language: en"
```

### **📁 CURRENT WORKING EXAMPLES**

#### **✅ Company Services (CURRENT - Working)**
```typescript
// Import: import { useCompanyService } from '@/src/core/services/company'
const companyService = useCompanyService();
const { state, loadAnalytics } = companyService;
// Usage: await companyService.loadAnalytics({ start_date, end_date })
```

#### **✅ Admin Services (CURRENT - Working)**
```typescript
// Import: import { useAdminService } from '@/src/core/services/admin'
const adminService = useAdminService();
// Usage: await adminService.loadDashboard()
```

#### **🆕 NEW Feature Example (MVVM - Current Pattern)**
```typescript
// ✅ CURRENT: import from local viewmodels folder
// In app/admin/companies/page.tsx
import { useAdminCompaniesViewModel } from './viewmodels';

const { state, loadCompanies } = useAdminCompaniesViewModel();
// Usage: await loadCompanies({ page: 1, per_page: 50 })
```

---

## 🎯 TYPE MANAGEMENT RULES

### **✅ WHERE TO PUT TYPES**

1. **Common/Shared Types**: `src/core/types/common.ts`
   - Base interfaces, API responses, pagination
   - Used across multiple roles

2. **CURRENT Role Types**: Use existing in `src/core/types/[role]/`
   - ✅ EXISTING: admin/, company/, agent/, auth/ directories
   - Continue using for current features
   - DO NOT create new files here

3. **NEW Feature Types**: In `src/core/types/[role]/` (centralized)
   - All API request/response interfaces stay centralized
   - Use absolute imports: `import type { Company } from '@/src/core/types/admin/companies'`
   - Internal ViewModel state types can be defined locally in the ViewModel file

### **❌ FORBIDDEN TYPE PATTERNS**
```typescript
// ❌ DON'T create new scattered files
src/core/types/company/new-feature.ts
src/core/types/agent/new-feature.ts

// ❌ DON'T mix CURRENT and NEW patterns
import { OldType } from '../../../core/types/company/old-feature'  // In ViewModel
```

### **✅ CORRECT TYPE PATTERNS**
```typescript
// ✅ Import API types from centralized location (absolute imports)
import type { Company, CompaniesQueryParams } from '@/src/core/types/admin/companies';
import type { CompanyAnalyticsRequest } from '@/src/core/types/company/analytics';

// ✅ Define internal state types in ViewModel file
// Location: app/admin/companies/viewmodels/companies.viewmodel.ts
interface CompaniesState {
  companies: Company[];      // ✅ Company type from centralized location
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  lastPage: number;
}

export function useAdminCompaniesViewModel() {
  const [state, setState] = useState<CompaniesState>({...});
  // ... rest of ViewModel
}
```

## 📋 CHECKLIST FOR NEW FEATURES

### **🔄 EXTENDING CURRENT Features**
- [ ] **Add repository method** to existing file in `/src/core/repositories/[role].repository.ts`
- [ ] **Add service method** to existing file in `/src/core/services/[role]/[service].service.ts`
- [ ] **Use existing types** from `/src/core/types/[role]/[feature].ts`
- [ ] **Import service** using: `import { useCompanyService } from '@/src/core/services/company'`

### **🆕 CREATING NEW Features (MVVM)**
- [ ] **Add API types** to `/src/core/types/[role]/[feature].ts` (if new types needed)
- [ ] **Add repository method** to existing file in `/src/core/repositories/[role].repository.ts`
- [ ] **Create ViewModel folder** at `/app/[role]/[feature]/viewmodels/`
- [ ] **Create ViewModel** at `/app/[role]/[feature]/viewmodels/[feature].viewmodel.ts`
- [ ] **Export ViewModel** from `/app/[role]/[feature]/viewmodels/index.ts`
- [ ] **Use absolute imports** in ViewModel: `import { useAdminRepository } from '@/src/core/repositories'`
- [ ] **Import ViewModel** in page: `import { useFeatureViewModel } from './viewmodels'`

## 🛡️ CODE REVIEW REQUIREMENTS

**Reviewers MUST reject code that:**

- ❌ Creates new files in `/src/core/services/` (legacy folders)
- ❌ Bypasses repositories (components/services calling API directly)
- ❌ Puts business logic in React components
- ❌ Creates multiple repository files per role
- ❌ Mixes current and new patterns incorrectly

**Reviewers MUST approve code that:**

- ✅ CURRENT: Uses existing services → repositories → APIClient
- ✅ NEW: Follows View → ViewModel → Repository → APIClient
- ✅ Adds methods to existing repository files only
- ✅ Uses proper imports for current vs new patterns
- ✅ Separates concerns properly between layers

## 🎯 PERFORMANCE GUIDELINES

### **✅ OPTIMIZATION PATTERNS**

1. **ViewModel Memoization**:
   ```typescript
   // ✅ Always wrap return object in useMemo
   return useMemo(() => ({
     state,
     actions,
     computedProperties
   }), [dependencies]);
   ```

2. **Repository Hooks**:
   ```typescript
   // ✅ Repository hooks use useMemo to prevent recreations
   export function useCompanyRepository(): CompanyRepository {
     return useMemo(() => new CompanyRepository(), []);
   }
   ```

3. **Computed Properties**:
   ```typescript
   // ✅ Use useMemo for expensive computations
   const totalRevenue = useMemo(() => {
     return analyticsData?.revenue || 0;
   }, [analyticsData]);
   ```

### **❌ PERFORMANCE ANTI-PATTERNS**

```typescript
// ❌ DON'T recreate ViewModels on every render
function BadComponent() {
  const viewModel = new SomeViewModel(); // Wrong!
  // ...
}

// ❌ DON'T include ViewModels in useEffect dependencies
useEffect(() => {
  viewModel.loadData();
}, [viewModel]); // Creates infinite loops!

// ❌ DON'T destructure repository hooks in useEffect deps
const repository = useCompanyRepository();
useEffect(() => {
  repository.getData();
}, [repository]); // Wrong!
```

---

## 🏆 SUMMARY: CURRENT STRUCTURE TO FOLLOW

**🔄 TRANSITIONAL ARCHITECTURE - MUST FOLLOW THESE RULES:**

### **✅ CURRENT Working Structure (Legacy)**
- **Flow**: Components → Services (in `/src/core/services/`) → Repositories (in `/src/core/repositories/`) → Next.js API Route → Laravel
- **Types**: Use existing files in `/src/core/types/[role]/`
- **Services**: Import from `/src/core/services/[role]`
- **Repositories**: 4 files only in `/src/core/repositories/`

### **🆕 NEW Features: MVVM Pattern (Recommended)**
- **Flow**: Components → ViewModels (in `/app/[role]/[feature]/viewmodels/`) → Repositories → Next.js API Route → Laravel
- **Types**: Centralized in `/src/core/types/[role]/`
- **Structure**: Feature-based organization with ViewModels co-located
- **Example**: `/app/admin/companies/viewmodels/companies.viewmodel.ts`

### **🛡️ CRITICAL RULES**
✅ **Repository Layer**: Always use existing 4 files in `/src/core/repositories/`
✅ **Next.js API Routes**: Always create/update routes in `/app/api/[role]/[feature]/route.ts`
✅ **API Calls**: Repositories call Next.js routes (start with `/api/`), NOT Laravel directly
✅ **Response Format**: All Next.js routes MUST return `{ code, message, data }`
✅ **URL Construction**: Remove `/admin/v3` prefix from Laravel endpoints
✅ **Business Logic**: In services (current) or ViewModels (new), never in components
✅ **Type Organization**: Centralized in `/src/core/types/[role]/`
✅ **No New Service Files**: Never create new files in `/src/core/services/`

### **📚 KEY RESOURCES**
- **Implementation Guide**: See [🚀 COMPLETE IMPLEMENTATION GUIDE](#-complete-implementation-guide) for step-by-step instructions
- **Common Issues**: See [⚠️ COMMON PITFALLS & SOLUTIONS](#️-common-pitfalls--solutions) for real-world problems and fixes
- **Pre-Deployment**: See [✅ PRE-DEPLOYMENT CHECKLIST](#-pre-deployment-checklist) before pushing code
- **URL Patterns**: See [📊 QUICK REFERENCE: URL CONSTRUCTION](#-quick-reference-url-construction-patterns) for endpoint mapping

**Follow this transitional structure religiously until full MVVM migration! 🚀**

---

## 🎓 FINAL NOTES

**When implementing new features:**
1. **Read this document first** - Especially the Implementation Guide and Common Pitfalls sections
2. **Follow the checklist** - Use the Pre-Deployment Checklist to verify your work
3. **Test thoroughly** - Check browser network tab, server logs, and all UI states
4. **Ask when unsure** - Better to clarify than to implement incorrectly

**Common mistakes to avoid:**
- ❌ URL path duplication (most common!)
- ❌ Missing `code` field in responses
- ❌ Repository calling Laravel directly instead of Next.js routes
- ❌ Wrong HTTP methods (GET vs POST)
- ❌ Not forwarding query parameters
- ❌ Infinite re-render loops from wrong useEffect deps

**This architecture ensures:**
- ✅ Separation of concerns across all layers
- ✅ Type safety end-to-end
- ✅ Proper authentication and authorization
- ✅ Consistent error handling
- ✅ Maintainable and testable code
- ✅ Clear data flow

**Happy coding! 🚀**

---

## 🎨 UI/UX GUIDELINES

### **🔘 BUTTON STYLING STANDARDS**

All buttons in the application must follow these styling guidelines for consistency:

#### **Primary Action Buttons**

Use for main actions (create, submit, save, etc.):

```tsx
import { Button } from "@/components/ui/button"
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

<Button
  type="submit"
  disabled={isSubmitting}
  className={cn(
    "rounded-xl shadow-md",
    "bg-primary hover:bg-primary/90 text-white",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  )}
>
  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isSubmitting ? 'Creating...' : 'Create'}
</Button>
```

**✅ Required Classes:**
- `bg-primary` - Use theme primary color (never hardcoded colors)
- `hover:bg-primary/90` - Hover state with 90% opacity
- `text-white` - White text for primary buttons
- `rounded-xl` - Consistent rounded corners
- `shadow-md` - Medium shadow for depth
- `disabled:opacity-50 disabled:cursor-not-allowed` - Disabled states

#### **Secondary Action Buttons**

Use for cancel, back, or secondary actions:

```tsx
<Button
  type="button"
  variant="outline"
  className="rounded-xl"
  disabled={isSubmitting}
>
  Cancel
</Button>
```

#### **Destructive Action Buttons**

Use for delete or destructive actions:

```tsx
<Button
  type="button"
  variant="destructive"
  className={cn(
    "rounded-xl shadow-md",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  )}
  disabled={isDeleting}
>
  {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isDeleting ? 'Deleting...' : 'Delete'}
</Button>
```

#### **Icon Buttons**

Use for actions with only icons (back, close, etc.):

```tsx
import { ArrowLeft } from 'lucide-react'

<Button
  variant="outline"
  size="icon"
  className="rounded-xl"
>
  <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
</Button>
```

**✅ Icon Button Rules:**
- Always use `size="icon"` for icon-only buttons
- Apply `rotate-180` class for RTL support on directional icons
- Use consistent icon size: `w-5 h-5` for standard buttons, `w-4 h-4` for small buttons

### **⏳ LOADING STATE STANDARDS**

#### **Button Loading States**

Always use `Loader2` from `lucide-react` for loading spinners:

```tsx
import { Loader2 } from 'lucide-react'

// ✅ CORRECT: Spinner with text
<Button disabled={isLoading}>
  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isLoading ? 'Loading...' : 'Submit'}
</Button>

// ❌ WRONG: Text only (no visual indicator)
<Button disabled={isLoading}>
  {isLoading ? 'Loading...' : 'Submit'}
</Button>

// ❌ WRONG: Custom spinner or other icons
<Button disabled={isLoading}>
  {isLoading && <CustomSpinner />}
  Submit
</Button>
```

**✅ Loading Spinner Rules:**
- **Icon**: Always use `Loader2` from `lucide-react`
- **Size**: `h-4 w-4` for standard buttons, `h-3 w-3` for small buttons
- **Spacing**: `mr-2` (margin-right) for LTR, `ml-2` for RTL when needed
- **Animation**: Always include `animate-spin` class
- **Position**: Place before the text
- **Conditional**: Only show when loading state is active

#### **RTL Support for Loading Spinners**

For RTL layouts, adjust spacing:

```tsx
<Button disabled={isLoading}>
  {isLoading && (
    <Loader2 className={cn(
      "h-4 w-4 animate-spin",
      isRTL ? "ml-2" : "mr-2"
    )} />
  )}
  {isLoading ? t('loading') : t('submit')}
</Button>
```

#### **Page-Level Loading States**

For full-page or section loading, use shimmer components:

```tsx
// Example: Table loading
{isLoading ? (
  <CompaniesTableShimmer />
) : (
  <CompaniesTable data={companies} />
)}

// Example: Card loading
{isLoading ? (
  <AnalyticsShimmer />
) : (
  <AnalyticsCard data={analytics} />
)}
```

**✅ Shimmer Component Rules:**
- Create dedicated shimmer components for each major UI section
- Match the layout structure of the actual content
- Use `animate-pulse` for shimmer effect
- Store in same directory as the component (e.g., `CompaniesTable.tsx` → `CompaniesTableShimmer.tsx`)

### **🎨 COLOR USAGE STANDARDS**

**✅ ALWAYS USE:**
- `bg-primary` / `text-primary` - Primary brand color
- `bg-destructive` / `text-destructive` - Destructive actions (delete, remove)
- `bg-secondary` / `text-secondary` - Secondary UI elements
- `bg-muted` / `text-muted` - Muted backgrounds and text
- `bg-accent` / `text-accent` - Accent colors for highlights

**❌ NEVER USE:**
- Hardcoded colors like `bg-blue-500`, `text-red-600`, etc.
- Inline styles with color values
- Custom color variables outside of theme

**Exception:**
- Utility colors for specific states: `text-green-600` for success indicators, `text-red-600` for error states (sparingly)

### **📱 RESPONSIVE BUTTON PATTERNS**

```tsx
// Full width on mobile, auto on desktop
<Button className="w-full sm:w-auto rounded-xl">
  Submit
</Button>

// Stack buttons vertically on mobile
<div className="flex flex-col sm:flex-row gap-3">
  <Button variant="outline" className="rounded-xl">Cancel</Button>
  <Button className="bg-primary rounded-xl">Submit</Button>
</div>
```

### **♿ ACCESSIBILITY REQUIREMENTS**

**All buttons MUST include:**

```tsx
// ✅ CORRECT: Clear button with accessible states
<Button
  type="submit"
  disabled={isSubmitting}
  aria-busy={isSubmitting}
  aria-label={isSubmitting ? 'Creating company...' : 'Create company'}
  className="bg-primary rounded-xl"
>
  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isSubmitting ? t('creating') : t('create')}
</Button>

// ✅ CORRECT: Icon button with aria-label
<Button
  variant="outline"
  size="icon"
  aria-label="Go back"
  className="rounded-xl"
>
  <ArrowLeft className="w-5 h-5" />
</Button>
```

**✅ Accessibility Checklist:**
- [ ] All icon-only buttons have `aria-label`
- [ ] Loading states include `aria-busy` attribute
- [ ] Disabled buttons have `disabled` attribute
- [ ] Form submit buttons have `type="submit"`
- [ ] Cancel/close buttons have `type="button"`

### **📋 FORM INPUT STANDARDS**

**All form inputs MUST include:**

```tsx
// ✅ CORRECT: Proper autocomplete attributes
<Input
  id="username"
  type="text"
  autoComplete="username"
  required
  className="rounded-xl"
/>

<Input
  id="password"
  type="password"
  autoComplete="new-password"  // For signup/create forms
  // autoComplete="current-password"  // For login forms
  required
  minLength={6}
  className="rounded-xl"
/>

<Input
  id="email"
  type="email"
  autoComplete="email"
  required
  className="rounded-xl"
/>
```

**✅ Autocomplete Values:**
- `username` - Username fields
- `new-password` - Password fields in signup/create forms
- `current-password` - Password fields in login forms
- `email` - Email address fields
- `name` - Full name fields
- `tel` - Phone number fields
- `off` - Disable autocomplete (use sparingly)

### **🎨 UI COMPONENT QUICK REFERENCE**

#### **Complete Button Examples**

```tsx
// Primary Submit Button
<Button
  type="submit"
  disabled={isSubmitting}
  className={cn(
    "w-full rounded-xl shadow-md",
    "bg-primary hover:bg-primary/90 text-white",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  )}
>
  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isSubmitting ? t('saving') : t('save')}
</Button>

// Secondary Cancel Button
<Button
  type="button"
  variant="outline"
  className="w-full rounded-xl"
  disabled={isSubmitting}
>
  {t('cancel')}
</Button>

// Destructive Delete Button
<Button
  type="button"
  variant="destructive"
  className={cn(
    "rounded-xl shadow-md",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  )}
  disabled={isDeleting}
>
  {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isDeleting ? t('deleting') : t('delete')}
</Button>

// Icon Back Button
<Button
  variant="outline"
  size="icon"
  className="rounded-xl"
  aria-label={t('goBack')}
>
  <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
</Button>
```

---

**These UI/UX standards ensure:**
- ✅ Consistent user experience across the application
- ✅ Proper theme color usage
- ✅ Clear loading states with visual feedback
- ✅ Accessibility compliance
- ✅ RTL support
- ✅ Responsive design

**Follow these guidelines for all new features and components! 🎨**

---

## ⚠️ ERROR HANDLING STANDARDS

Proper error handling is critical for good UX. Follow these patterns for all forms and API interactions.

### **🚨 CRITICAL: ERROR HANDLING CONVENTION**

> **⚠️ MANDATORY RULE: `message` goes to toast, `errors` go under fields**

**The Pattern:**
- **`message`** → ALWAYS show in toast (success or error message for user)
- **`errors`** → Field-specific errors shown under input fields in red

**Both can display simultaneously!**

**Example Laravel Response:**
```json
{
  "status": 422,
  "message": "الحقل اسم المستخدم مأخوذ من قبل",
  "errors": {
    "username": ["The username has already been taken."],
    "password": ["Password must be at least 6 characters."]
  }
}
```

**How to Display:**
- ✅ Toast notification: "الحقل اسم المستخدم مأخوذ من قبل" (the `message`)
- ✅ Under username field: "The username has already been taken." (from `errors.username`)
- ✅ Under password field: "Password must be at least 6 characters." (from `errors.password`)

**Key Points:**
- Laravel uses `errors` (plural) for field-specific validation errors
- We store this in our state as `validationErrors`
- The `message` is ALWAYS shown in toast, regardless of whether there are field errors
- HTTP status can be 400, 422, or other error codes - we don't filter by status code

**Detection Logic:**
```typescript
// ✅ CORRECT: Always show message in toast, extract errors for fields
try {
  const response = await repository.submitForm(formData);

  if (response.code === 200) {
    toast.success(response.message); // Show success message
  } else {
    toast.error(response.message); // Show error message
  }
} catch (error: any) {
  // Show message in toast (if available)
  if (error.response?.message) {
    toast.error(error.response.message);
  }

  // Extract field errors (if available)
  if (error.response?.errors) {
    setState({ validationErrors: error.response.errors });
  }
}

// ❌ WRONG: Trying to decide between toast OR field errors
if (isFieldErrors) {
  setValidationErrors(errorData);  // Only this
} else {
  toast.error(message);  // Only this
}
// Should do BOTH!
```

---

### **📋 ERROR RESPONSE STRUCTURE**

Laravel API returns errors in this format:

**Validation Error Response:**
```json
{
  "message": "General error message for user",
  "errors": {
    "field_name": ["Error message for this field"],
    "another_field": ["Error message for another field"]
  }
}
```

**Success Response:**
```json
{
  "message": "Operation completed successfully",
  "data": { ... }
}
```

**HTTP Status Codes:**
- **200** - Success
- **400** - Bad request
- **401** - Unauthorized
- **403** - Forbidden
- **404** - Not found
- **422** - Validation error (most common for form validation)
- **500** - Internal server error

### **🔴 FIELD-SPECIFIC ERRORS**

**Display Location**: Under the specific input field in red text

**When to Use**:
- Field validation errors from backend (400 responses with field data)
- Required field errors
- Format validation errors (email, phone, etc.)
- Uniqueness errors (username already exists, etc.)

#### **ViewModel Pattern**

```typescript
interface FormState {
  isSubmitting: boolean;
  validationErrors: Record<string, string[]> | null;  // Field errors (from errors object)
  success: boolean;
  successMessage: string | null;
}

export function useFormViewModel() {
  const [state, setState] = useState<FormState>({
    isSubmitting: false,
    validationErrors: null,
    success: false,
    successMessage: null,
  });

  const submitForm = useCallback(async (formData: FormData) => {
    setState(prev => ({ ...prev, isSubmitting: true, validationErrors: null }));

    try {
      const response = await repository.submitForm(formData);

      if (response.code === 200 && response.data) {
        // Success: message will be shown in toast by component
        setState(prev => ({
          ...prev,
          isSubmitting: false,
          success: true,
          successMessage: response.message
        }));
        return true;
      } else {
        // Non-200 response: message will be shown in toast by component
        setState(prev => ({
          ...prev,
          isSubmitting: false,
        }));
        // Let component handle toast.error(response.message)
        return false;
      }
    } catch (error: any) {
      // ⚠️ CRITICAL: Extract field errors from errors object (if available)
      if (error.response?.errors) {
        setState(prev => ({
          ...prev,
          validationErrors: error.response.errors,  // Field errors
          isSubmitting: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          isSubmitting: false,
        }));
      }

      // Component will handle:
      // 1. toast.error(error.response?.message) for the general message
      // 2. Display validationErrors under fields

      return false;
    }
  }, [repository]);

  return useMemo(() => ({
    state,
    submitForm,
  }), [state, submitForm]);
}
```

**Key Changes from Old Pattern:**
- ❌ **Removed**: `error` field (we don't store general errors in state)
- ✅ **Why**: The `message` is shown immediately in toast by the component, no need to store it
- ✅ **Keep**: `validationErrors` for field-specific errors from `errors` object
- ✅ **Added**: `successMessage` to pass success message to component for toast

#### **Component Pattern**

```typescript
export function FormComponent() {
  const { state, submitForm } = useFormViewModel();
  const [formData, setFormData] = useState({ username: '', password: '' });

  // Helper to get field error from validationErrors
  const getFieldError = (fieldName: string): string | null => {
    if (!state.validationErrors) return null;
    const errors = state.validationErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : null;
  };

  // ⚠️ Show success message in toast
  useEffect(() => {
    if (state.success && state.successMessage) {
      toast.success(state.successMessage);
    }
  }, [state.success, state.successMessage]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await submitForm(formData);

    // If there's an error response, the ViewModel already extracted:
    // - validationErrors (will show under fields)
    // But we still need to show the message in toast here
    // (The ViewModel doesn't store it, so we handle it inline)
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Example field with error display */}
      <div className="space-y-2">
        <Label htmlFor="username">Username *</Label>
        <Input
          id="username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          className={cn("rounded-xl", getFieldError('username') && "border-red-500")}
        />
        {/* Field-specific error from errors object */}
        {getFieldError('username') && (
          <p className="text-sm text-red-600 font-medium">
            {getFieldError('username')}
          </p>
        )}
      </div>

      <Button type="submit" disabled={state.isSubmitting}>
        {state.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Submit
      </Button>
    </form>
  );
}
```

**Simpler Pattern (Recommended):**

For simpler error handling where the component directly catches errors:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const response = await repository.createAgent(formData);

    if (response.code === 200) {
      // Show success message
      toast.success(response.message);
    } else {
      // Show error message
      toast.error(response.message);
    }
  } catch (error: any) {
    // Show error message in toast
    if (error.response?.message) {
      toast.error(error.response?.message);
    }

    // Extract field errors and update state
    if (error.response?.errors) {
      setValidationErrors(error.response.errors);
    }
  }
};
```

**Both message AND errors display:**
- ✅ `message` → Toast notification
- ✅ `errors.fieldname` → Under specific input field

**✅ Field Error Display Rules:**
- **Text Color**: `text-red-600`
- **Font Weight**: `font-medium`
- **Font Size**: `text-sm`
- **Border**: Add `border-red-500` to input when error exists
- **Position**: Directly under the input field
- **Spacing**: Use `space-y-2` on parent div for consistent spacing

### **🔴 GENERAL ERRORS**

**Display Location**: Toast notification (red background, white text)

**When to Use**:
- Network errors (timeout, connection failed)
- Server errors (500, 503, etc.)
- Authentication errors (401, 403)
- Non-field-specific errors
- General validation messages without field mapping

#### **Toast Usage**

```typescript
import { toast } from 'sonner';

// ✅ CORRECT: Use toast.error for general errors
useEffect(() => {
  if (state.error) {
    toast.error(state.error);
  }
}, [state.error]);

// ✅ CORRECT: Success toast
useEffect(() => {
  if (state.success) {
    toast.success('Operation completed successfully!');
  }
}, [state.success]);

// ❌ WRONG: Don't show field errors in toast
useEffect(() => {
  if (state.validationErrors) {
    const firstError = Object.values(state.validationErrors)[0];
    toast.error(firstError[0]); // ❌ Show under field instead!
  }
}, [state.validationErrors]);
```

**Toast Characteristics** (pre-configured):
- **Error Toast**: Red background, white text
- **Success Toast**: Green background, white text
- **Auto-dismiss**: Automatically disappears after 3-5 seconds
- **Position**: Top-right corner (or as configured)

### **🎯 COMPLETE ERROR HANDLING EXAMPLE**

#### **Step 1: ViewModel with Error Separation**

```typescript
// app/admin/add-company/viewmodels/add-company.viewmodel.ts
import { useState, useCallback, useMemo } from 'react';
import { useAdminRepository } from '@/src/core/repositories';

interface AddCompanyState {
  isSubmitting: boolean;
  error: string | null;                    // General errors (toast)
  validationErrors: Record<string, string[]> | null;  // Field errors
  success: boolean;
}

export function useAddCompanyViewModel() {
  const repository = useAdminRepository();
  const [state, setState] = useState<AddCompanyState>({
    isSubmitting: false,
    error: null,
    validationErrors: null,
    success: false,
  });

  const createCompany = useCallback(async (formData: FormData) => {
    setState(prev => ({
      ...prev,
      isSubmitting: true,
      error: null,
      validationErrors: null
    }));

    try {
      const response = await repository.createCompany(formData);

      if (response.code === 200 && response.data) {
        setState(prev => ({ ...prev, isSubmitting: false, success: true }));
        return true;
      } else {
        setState(prev => ({
          ...prev,
          error: response.message || 'Failed to create company',
          isSubmitting: false,
        }));
        return false;
      }
    } catch (error: any) {
      if (error.response?.code === 400 && error.response?.data) {
        const errorData = error.response.data;
        const isFieldErrors = typeof errorData === 'object' &&
                             errorData !== null &&
                             !Array.isArray(errorData);

        if (isFieldErrors) {
          // Field errors - will show under inputs
          setState(prev => ({
            ...prev,
            validationErrors: errorData,
            error: null,
            isSubmitting: false,
          }));
        } else {
          // General error - will show in toast
          setState(prev => ({
            ...prev,
            error: error.response.message || 'Validation failed',
            validationErrors: null,
            isSubmitting: false,
          }));
        }
      } else {
        // System/network errors - will show in toast
        setState(prev => ({
          ...prev,
          error: error.message || 'Failed to create company',
          validationErrors: null,
          isSubmitting: false,
        }));
      }
      return false;
    }
  }, [repository]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null, validationErrors: null }));
  }, []);

  return useMemo(() => ({
    state,
    createCompany,
    clearError,
  }), [state, createCompany, clearError]);
}
```

#### **Step 2: Component with Error Display**

```typescript
// app/admin/add-company/page.tsx
"use client"

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useAddCompanyViewModel } from './viewmodels';
import { cn } from '@/lib/utils';

export default function AddCompanyPage() {
  const { state, createCompany, clearError } = useAddCompanyViewModel();
  const [formData, setFormData] = useState({ username: '', password: '' });

  // Helper to get field error
  const getFieldError = (fieldName: string): string | null => {
    if (!state.validationErrors) return null;
    const errors = state.validationErrors[fieldName];
    return errors && errors.length > 0 ? errors[0] : null;
  };

  // Show general errors in toast only
  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

  // Show success in toast
  useEffect(() => {
    if (state.success) {
      toast.success('Company created successfully!');
    }
  }, [state.success]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await createCompany(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Username field with error display */}
      <div className="space-y-2">
        <Label htmlFor="username">Username *</Label>
        <Input
          id="username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          className={cn("rounded-xl", getFieldError('username') && "border-red-500")}
        />
        {getFieldError('username') && (
          <p className="text-sm text-red-600 font-medium">
            {getFieldError('username')}
          </p>
        )}
      </div>

      {/* Password field with error display */}
      <div className="space-y-2">
        <Label htmlFor="password">Password *</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className={cn("rounded-xl", getFieldError('password') && "border-red-500")}
        />
        {getFieldError('password') && (
          <p className="text-sm text-red-600 font-medium">
            {getFieldError('password')}
          </p>
        )}
      </div>

      <Button type="submit" disabled={state.isSubmitting}>
        {state.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Submit
      </Button>
    </form>
  );
}
```

### **📊 ERROR RESPONSE EXAMPLES**

#### **Field-Specific Errors (400 Response)**

```json
{
  "code": 400,
  "message": "Validation failed",
  "data": {
    "username": ["The username has already been taken."],
    "password": ["The password must be at least 6 characters."],
    "email": ["The email must be a valid email address."]
  }
}
```

**Handling**: Show each error under its respective field

#### **General Error (400 Response)**

```json
{
  "code": 400,
  "message": "Invalid request data",
  "data": null
}
```

**Handling**: Show message in toast

#### **Server Error (500 Response)**

```json
{
  "code": 500,
  "message": "Internal server error",
  "data": null
}
```

**Handling**: Show message in toast

#### **Network Error**

```javascript
// When fetch fails (timeout, no connection, etc.)
{
  message: "Network request failed"
}
```

**Handling**: Show in toast

### **✅ ERROR HANDLING CHECKLIST**

#### **ViewModel:**
- [ ] State includes both `error` (general) and `validationErrors` (fields)
- [ ] Error handling separates field errors from general errors
- [ ] Field errors stored in `validationErrors` with `error: null`
- [ ] General errors stored in `error` with `validationErrors: null`
- [ ] Clear errors before new submission

#### **Component:**
- [ ] Helper function `getFieldError(fieldName)` implemented
- [ ] General errors displayed in toast (not field errors)
- [ ] Field errors displayed under inputs in red
- [ ] Input border turns red when field has error (`border-red-500`)
- [ ] Error text uses `text-sm text-red-600 font-medium`
- [ ] Errors cleared when form is resubmitted

#### **User Experience:**
- [ ] Field errors are visible and next to the problematic field
- [ ] General errors show in toast with proper styling
- [ ] Success messages show in toast
- [ ] Loading states prevent duplicate submissions
- [ ] Errors are cleared when user corrects input

### **❌ COMMON MISTAKES TO AVOID**

```typescript
// ❌ WRONG: Showing field errors in toast
useEffect(() => {
  if (state.validationErrors) {
    Object.values(state.validationErrors).forEach(errors => {
      toast.error(errors[0]); // Wrong! Show under fields instead
    });
  }
}, [state.validationErrors]);

// ✅ CORRECT: Only show general errors in toast
useEffect(() => {
  if (state.error) {
    toast.error(state.error);
  }
}, [state.error]);

// ❌ WRONG: Not checking for field errors
<Input id="username" value={username} />
<p className="text-red-600">{state.error}</p> // Shows wrong error type

// ✅ CORRECT: Check specific field error
<Input
  id="username"
  value={username}
  className={cn("rounded-xl", getFieldError('username') && "border-red-500")}
/>
{getFieldError('username') && (
  <p className="text-sm text-red-600 font-medium">{getFieldError('username')}</p>
)}

// ❌ WRONG: Hardcoded error styling
<p style={{ color: 'red' }}>{error}</p>

// ✅ CORRECT: Use Tailwind classes
<p className="text-sm text-red-600 font-medium">{error}</p>
```

### **🎨 ERROR STYLING REFERENCE**

```tsx
// Field Error Text
<p className="text-sm text-red-600 font-medium">
  {errorMessage}
</p>

// Input with Error Border
<Input
  className={cn(
    "rounded-xl",
    hasError && "border-red-500"
  )}
/>

// Error Container (if grouping multiple errors)
<div className="bg-red-50 border border-red-200 rounded-xl p-3">
  <p className="text-sm text-red-600 font-medium">{errorMessage}</p>
</div>
```

---

**Error Handling Summary:**
- ✅ **Field errors**: Under inputs in red (`text-sm text-red-600 font-medium`)
- ✅ **General errors**: In toast (red background, white text)
- ✅ **Success messages**: In toast (green background, white text)
- ✅ **Separation**: ViewModel handles error type separation
- ✅ **Clarity**: Users know exactly which field has an issue

**Follow these error handling patterns for all forms! ⚠️**
---

## 🔍 SEARCHABLE SELECTOR PATTERN (POPOVER + COMMAND)

> **Critical UI Pattern**: Use this for searchable dropdowns inside dialogs to avoid mouse click issues

### **📋 OVERVIEW**

When implementing searchable dropdown selectors (especially inside Dialog components), you MUST use the Popover + Command pattern with specific configurations to avoid mouse click failures.

### **⚠️ THE PROBLEM**

**Common Issue**: Searchable selectors inside Dialog components don't respond to mouse clicks:
- ✅ Keyboard navigation works (Enter, Arrow keys)
- ❌ Mouse clicks do nothing
- ❌ Dropdown doesn't open on click
- ❌ Items can't be selected with mouse

**Root Cause**: 
- Radix UI Popover inside Dialog components has focus trapping conflicts
- Z-index layering issues prevent proper event handling
- Missing `modal` and portal configuration

### **✅ THE SOLUTION**

Use Popover + Command with these **MANDATORY** configurations:

```tsx
<Popover
  open={isOpen}
  onOpenChange={setIsOpen}
  modal={true}  // ⚠️ CRITICAL: Enables proper focus management
>
  <PopoverTrigger asChild>
    <Button
      variant="outline"
      role="combobox"
      aria-expanded={isOpen}
      className="justify-between w-full text-right"
      type="button"  // ⚠️ CRITICAL: Prevents form submission
    >
      {selectedLabel || 'اختر العنصر'}
    </Button>
  </PopoverTrigger>
  <PopoverContent
    dir="rtl"
    className="p-0 w-[--radix-popover-trigger-width] text-right max-h-96 z-[60]"  // ⚠️ CRITICAL: z-[60] for dialogs
    align="start"
    side="bottom"  // ⚠️ CRITICAL: Explicit positioning
    sideOffset={4}
  >
    <Command className="text-right">
      <CommandInput placeholder="ابحث..." className="text-right placeholder:text-right" />
      <CommandList className="text-right max-h-80 overflow-y-auto">
        <CommandEmpty>لا توجد نتائج</CommandEmpty>
        <CommandGroup>
          {items.map((item) => (
            <CommandItem
              key={item.id}
              value={item.name}
              className="justify-end text-right cursor-pointer"  // ⚠️ CRITICAL: cursor-pointer
              onSelect={() => {
                setSelectedId(item.id.toString())
                setIsOpen(false)
              }}
            >
              {item.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  </PopoverContent>
</Popover>
```

### **🛠️ COMPLETE IMPLEMENTATION GUIDE**

#### **Step 1: Add Required State**

```tsx
// Single selector state
const [selectedRegion, setSelectedRegion] = useState("")
const [regionOpen, setRegionOpen] = useState(false)

// For multiple selectors (e.g., dynamic product list)
const [productPopovers, setProductPopovers] = useState<Record<string, boolean>>({})
```

#### **Step 2: Add Helper Function for Selected Label**

```tsx
// Using useMemo for performance
const selectedRegionLabel = useMemo(() => {
  if (!selectedRegion) return ""
  const found = regions.find(r => r.id.toString() === selectedRegion)
  return found ? found.name : ""
}, [selectedRegion, regions])

// Or simple helper function
const getSelectedProductLabel = (productId: string) => {
  if (!productId) return ""
  const found = productsCatalog.find(p => p.id.toString() === productId)
  return found ? found.name : ""
}
```

#### **Step 3: Implement Searchable Selector**

```tsx
<div className="grid gap-2">
  <Label htmlFor="region" className="text-right text-gray-700 font-medium">
    اختيار المنطقة
  </Label>
  
  <Popover 
    open={regionOpen} 
    onOpenChange={setRegionOpen} 
    modal={true}
  >
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={regionOpen}
        className="justify-between w-full text-right"
        type="button"
      >
        {regionsLoading 
          ? 'جاري تحميل المناطق...' 
          : (regionsError 
            ? 'خطأ في تحميل المناطق' 
            : (selectedRegionLabel || 'اختر المنطقة')
          )
        }
      </Button>
    </PopoverTrigger>
    
    <PopoverContent
      dir="rtl"
      className="p-0 w-[--radix-popover-trigger-width] text-right max-h-96 z-[60]"
      align="start"
      side="bottom"
      sideOffset={4}
    >
      <Command className="text-right">
        <CommandInput 
          placeholder="ابحث عن المنطقة..." 
          className="text-right placeholder:text-right" 
        />
        <CommandList className="text-right max-h-80 overflow-y-auto">
          <CommandEmpty>لا توجد نتائج</CommandEmpty>
          <CommandGroup>
            {regions.map((region) => (
              <CommandItem
                key={region.id}
                value={region.name}
                className="justify-end text-right cursor-pointer"
                onSelect={() => {
                  setSelectedRegion(region.id.toString())
                  setRegionOpen(false)
                }}
              >
                {region.name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>
</div>
```

#### **Step 4: Reset State Properly**

```tsx
// When dialog closes
const resetDialogState = () => {
  setSelectedRegion("")
  setRegionOpen(false)  // ⚠️ CRITICAL: Reset popover state
  // ... other resets
}

// When dependent data changes (e.g., company selection)
const resetDependentData = () => {
  setSelectedRegion("")
  setRegionOpen(false)  // ⚠️ CRITICAL: Reset popover state
  // ... other resets
}
```

### **🔴 COMMON PITFALLS**

#### **Pitfall #1: Missing `modal={true}`**
```tsx
// ❌ WRONG: Mouse clicks won't work inside Dialog
<Popover open={isOpen} onOpenChange={setIsOpen}>

// ✅ CORRECT: Enables proper focus management
<Popover open={isOpen} onOpenChange={setIsOpen} modal={true}>
```

#### **Pitfall #2: Missing `type="button"`**
```tsx
// ❌ WRONG: May trigger form submission
<PopoverTrigger asChild>
  <Button variant="outline" role="combobox">

// ✅ CORRECT: Prevents form submission
<PopoverTrigger asChild>
  <Button variant="outline" role="combobox" type="button">
```

#### **Pitfall #3: Wrong Z-Index**
```tsx
// ❌ WRONG: Appears behind Dialog (z-50)
<PopoverContent className="p-0">

// ✅ CORRECT: Appears above Dialog
<PopoverContent className="p-0 z-[60]">
```

#### **Pitfall #4: Missing `cursor-pointer`**
```tsx
// ❌ WRONG: No visual feedback on hover
<CommandItem className="justify-end text-right">

// ✅ CORRECT: Shows pointer cursor
<CommandItem className="justify-end text-right cursor-pointer">
```

#### **Pitfall #5: Missing Position Configuration**
```tsx
// ❌ WRONG: Unpredictable positioning
<PopoverContent className="...">

// ✅ CORRECT: Explicit positioning
<PopoverContent 
  className="..." 
  align="start" 
  side="bottom" 
  sideOffset={4}
>
```

#### **Pitfall #6: Not Resetting Popover State**
```tsx
// ❌ WRONG: Popover stays open after dialog closes
const resetDialog = () => {
  setSelectedRegion("")
  // Missing: setRegionOpen(false)
}

// ✅ CORRECT: Reset all state
const resetDialog = () => {
  setSelectedRegion("")
  setRegionOpen(false)
}
```

### **📝 IMPLEMENTATION CHECKLIST**

**Before implementing a searchable selector:**
- [ ] Add state for selected value
- [ ] Add state for popover open/close
- [ ] Create helper function for selected label
- [ ] Add `modal={true}` to Popover
- [ ] Add `type="button"` to trigger Button
- [ ] Add `z-[60]` to PopoverContent
- [ ] Add `side="bottom"` and `sideOffset={4}` to PopoverContent
- [ ] Add `cursor-pointer` to CommandItem
- [ ] Reset popover state in reset functions
- [ ] Test with mouse clicks
- [ ] Test with keyboard navigation

### **🎯 WHEN TO USE THIS PATTERN**

**✅ USE for:**
- Searchable dropdowns with many items (>10)
- Selectors inside Dialog components
- Dropdowns that need filtering/search
- Multi-level selection with search

**❌ DON'T USE for:**
- Simple dropdowns with few items (<10) → Use regular Select
- Non-searchable selections → Use regular Select
- Radio button groups → Use RadioGroup
- Checkboxes → Use Checkbox components

### **🔍 COMPARISON: SELECT vs POPOVER+COMMAND**

| Feature | Regular Select | Popover + Command |
|---------|----------------|-------------------|
| Searchable | ❌ No | ✅ Yes |
| Mouse clicks in Dialog | ✅ Works | ⚠️ Needs config |
| Large datasets | ❌ Poor UX | ✅ Good UX |
| Keyboard navigation | ✅ Works | ✅ Works |
| Setup complexity | ✅ Simple | ⚠️ Complex |
| Best for | <10 items | >10 items |

### **📚 REAL-WORLD EXAMPLE**

See `/app/admin/oil-transactions-temp/page.tsx` for complete implementation:
- Car selector (lines 468-510)
- Product selector (lines 623-668)
- Region selector (lines 551-592)

### **🚨 TROUBLESHOOTING**

**Problem**: Popover doesn't open on mouse click
- ✅ Check: `modal={true}` on Popover
- ✅ Check: `type="button"` on trigger Button
- ✅ Check: `z-[60]` on PopoverContent

**Problem**: Popover appears behind Dialog
- ✅ Add `z-[60]` or higher to PopoverContent className

**Problem**: Items not clickable with mouse
- ✅ Add `cursor-pointer` to CommandItem className
- ✅ Verify `onSelect` handler is present

**Problem**: Popover stays open after selection
- ✅ Call `setIsOpen(false)` in onSelect handler

**Problem**: Popover position is wrong
- ✅ Add `side="bottom"` and `sideOffset={4}` to PopoverContent

---

**Summary**: Always use Popover + Command with `modal={true}`, `z-[60]`, and `type="button"` for searchable selectors inside dialogs to ensure mouse clicks work properly.
