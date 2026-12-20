# CineTrack — Engineering Standards, Architecture & Rules of Code

This document establishes the mandatory architectural principles, patterns, and coding standards for the **CineTrack** project. All developers, agents, and automated tools must strictly adhere to these rules without exception.

---

## 1. Zero-Tolerance Constraints (Critical Rules)

### 1.1 No Hardcoded / Static Colors Anywhere
- ❌ **STRICTLY FORBIDDEN**: `#FFFFFF`, `#000000`, `rgb(...)`, `rgba(...)`, `hsl(...)` inline styles, or arbitrary Tailwind color values like `bg-[#0f172a]`, `text-[#ff0000]`.
- ✅ **MANDATORY**: Use semantic CSS variable design tokens wired into Tailwind CSS:
  - Backgrounds: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-accent`, `bg-primary`, `bg-secondary`
  - Text: `text-foreground`, `text-card-foreground`, `text-muted-foreground`, `text-primary-foreground`, `text-accent-foreground`
  - Borders & Rings: `border-border`, `border-input`, `ring-ring`
  - Status Accents: `text-destructive`, `bg-destructive`, `text-warning`, `text-success`
  - Central Source of Truth: All color definitions and semantic utility tokens reside in `@/constants/colors.ts`.
- Light & Dark mode switching relies 100% on these HSL tokens managed through `next-themes`.

### 1.2 No Hardcoded / Static API Endpoints Anywhere
- ❌ **STRICTLY FORBIDDEN**: Fetching strings directly such as `fetch("/api/movies")`, `axios.get("/api/admin/users")`.
- ✅ **MANDATORY**: Every single API route, internal endpoint, and external URI must be declared and imported from `@/config/endpoints` or `@/constants/endpoints.ts`.
- Dynamic URL builders must be pure helper functions in `endpoints.ts` (e.g., `ENDPOINTS.MOVIES.BY_ID(id)`).

### 1.3 No Hardcoded / Arbitrary Text Sizes Anywhere
- ❌ **STRICTLY FORBIDDEN**: `text-[13px]`, `text-[17px]`, `style={{ fontSize: "14px" }}`.
- ✅ **MANDATORY**: Use the centralized typography presets from `@/constants/typography.ts` (`TYPOGRAPHY.h1`, `TYPOGRAPHY.body`, `TYPOGRAPHY.badge`, etc.) or standard Tailwind typography scale tokens:
  - Microcopy / Badges: `text-xs`
  - Secondary / Form labels / Table cells: `text-sm`
  - Body text / Regular inputs: `text-base`
  - Subheaders / Card titles: `text-lg`
  - Section headers: `text-xl`
  - Page titles: `text-2xl`
  - Large display headings: `text-3xl`, `text-4xl`, `text-5xl`

### 1.4 No Duplicate or Bespoke Base Components
- ❌ **STRICTLY FORBIDDEN**: Creating custom ad-hoc `<button>`, `<input>`, `<select>`, modal overlays, or raw drawer HTML.
- ✅ **MANDATORY**: Use official **shadcn/ui** components located in `@/components/ui/`:
  - Buttons: `Button` from `@/components/ui/button`
  - Inputs & Textareas: `Input`, `Textarea` from `@/components/ui/input`, `@/components/ui/textarea`
  - Dialogs & Modals: `Dialog`, `Sheet`, `AlertDialog` from `@/components/ui/dialog`, etc.
  - Form Fields: `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` with `react-hook-form` + `zod`
  - Feedback: `Badge`, `Skeleton`, `Toast / Sonner`, `Alert`
  - Navigation & Menus: `DropdownMenu`, `Tabs`, `Pagination`, `Breadcrumb`

### 1.5 No Direct `fetch()` Calls in UI Components
- ❌ **STRICTLY FORBIDDEN**: Calling `fetch(...)` directly inside `.tsx` UI components or pages.
- ✅ **MANDATORY**: All client-side network communication must go through:
  1. `src/lib/http/client.ts` (`apiRequest<T>`)
  2. `src/services/client/*.client.ts` (typed domain client services)
  3. `src/hooks/*.ts` (custom React hooks managing loading, error, state, and toast feedback)
- Avoid redundant parallel `Promise.all` client API calls when a single aggregated endpoint (e.g., `ENDPOINTS.MASTER_DATA.ALL`) can serve the view in one request.

### 1.6 No Hardcoded Frontend Route Strings Anywhere
- ❌ **STRICTLY FORBIDDEN**: Hardcoding route paths such as `href="/login"`, `router.push("/admin")`, or `redirect("/movies")`.
- ✅ **MANDATORY**: All page paths and dynamic route builders must be imported from `@/config/routes` (`ROUTES.PUBLIC.*`, `ROUTES.AUTH.*`, `ROUTES.ADMIN.*`).

### 1.7 Mandatory Error Boundaries, 404 Pages & Toast Feedback
- ✅ **MANDATORY**: Every route group must be protected by `error.tsx` and `not-found.tsx` boundaries, and every user/admin mutation must surface clear feedback via `<Toaster />` (`toast.success`, `toast.error`).

---

## 2. Directory & Folder Architecture

The project adheres to the Next.js App Router enterprise folder layout inside `src/`:

```
movies-tracker/
├── .env.example
├── .env.local
├── components.json             # shadcn/ui configuration
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── rules.md                    # This document
├── tailwind.config.ts          # Complete semantic theme tokens
├── tsconfig.json
└── src/
    ├── app/                    # Next.js App Router (Routes & Layouts)
    │   ├── layout.tsx          # Root layout with ThemeProvider, Font, Toaster
    │   ├── page.tsx            # Public Homepage
    │   ├── globals.css         # CSS Variables (Light & Dark tokens)
    │   ├── (auth)/             # Authentication Group
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── (public)/           # Public Browsing Group
    │   │   ├── movies/
    │   │   │   ├── page.tsx        # Movie Discovery / Catalog (Filters + Search)
    │   │   │   └── [slug]/page.tsx # Movie Details Page
    │   │   ├── people/
    │   │   │   └── [id]/page.tsx   # Actor/Director Profile Page
    │   │   └── watchlist/page.tsx  # Registered User Watchlist
    │   ├── (admin)/admin/      # Admin Studio Group (Protected)
    │   │   ├── layout.tsx      # Admin Sidebar & Header Shell
    │   │   ├── page.tsx        # Admin Analytics Dashboard
    │   │   ├── movies/         # Movie CRUD & Media Manager
    │   │   ├── people/         # Cast/Crew Directory
    │   │   ├── production/     # Production Houses
    │   │   ├── banners/        # Hero Carousel & Promotional Banners
    │   │   ├── master-data/    # Taxonomy (Genres, Languages, Certs)
    │   │   └── users/          # User Management & RBAC (Super Admin)
    │   └── api/                # Next.js Server Route Handlers
    │       ├── auth/
    │       ├── movies/
    │       ├── people/
    │       ├── production-houses/
    │       ├── banners/
    │       ├── master-data/
    │       ├── watchlist/
    │       ├── reviews/
    │       └── users/
    │
    ├── components/             # Reusable UI Layer
    │   ├── ui/                 # Official shadcn/ui primitives
    │   ├── shared/             # Global cross-cutting components (ThemeToggle, Navbar, Footer, Logo)
    │   ├── movies/             # Movie-specific components (MovieCard, MovieGrid, MovieHero, TrailerModal)
    │   ├── admin/              # Admin-specific components (AdminSidebar, DataTable, StepForm)
    │   └── providers/          # Context Providers (ThemeProvider, SessionProvider, QueryProvider)
    │
    ├── config/                 # Static configuration files
    │   ├── site.ts             # App name, description, nav links
    │   └── endpoints.ts        # Centralized endpoint registry (Zero static strings)
    │
    ├── constants/              # Fixed enumerations & UI constants
    │   ├── roles.ts            # Super Admin, Admin, Registered User
    │   └── movie-status.ts     # Publication and Release status enums
    │
    ├── hooks/                  # Custom React hooks (e.g. useDebounce, useMediaQuery)
    ├── lib/                    # Shared core infrastructure
    │   ├── db/
    │   │   ├── mongodb.ts      # Singleton MongoDB Atlas client connection pool
    │   │   └── models/         # Mongoose or Typed MongoDB collection schemas
    │   ├── auth/               # Auth configuration & session utilities
    │   ├── utils.ts            # shadcn cn() helper and formatting functions
    │   └── validations/        # Zod schemas for all forms and API requests
    │
    ├── services/               # Business logic & Database access layer (Decoupled from routes)
    │   ├── movie.service.ts
    │   ├── person.service.ts
    │   ├── banner.service.ts
    │   ├── master-data.service.ts
    │   └── user.service.ts
    │
    └── types/                  # TypeScript interface & type definitions
        ├── movie.ts
        ├── person.ts
        ├── banner.ts
        ├── user.ts
        └── api.ts
```

---

## 3. Endpoints Registry Architecture (`src/config/endpoints.ts`)

All network calls must use `ENDPOINTS`. Direct URL strings inside components or services are rejected during lint/review.

```typescript
// src/config/endpoints.ts

export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    LOGOUT: "/api/auth/logout",
    SESSION: "/api/auth/session",
  },
  MOVIES: {
    BASE: "/api/movies",
    BY_ID: (id: string) => `/api/movies/${id}`,
    BY_SLUG: (slug: string) => `/api/movies/slug/${slug}`,
    FEATURED: "/api/movies/featured",
    POPULAR: "/api/movies/popular",
    NOW_SHOWING: "/api/movies/now-showing",
    UPCOMING: "/api/movies/upcoming",
    REVIEWS: (id: string) => `/api/movies/${id}/reviews`,
  },
  PEOPLE: {
    BASE: "/api/people",
    BY_ID: (id: string) => `/api/people/${id}`,
    CREDITS: (id: string) => `/api/people/${id}/credits`,
  },
  PRODUCTION_HOUSES: {
    BASE: "/api/production-houses",
    BY_ID: (id: string) => `/api/production-houses/${id}`,
  },
  BANNERS: {
    BASE: "/api/banners",
    ACTIVE: "/api/banners/active",
    BY_ID: (id: string) => `/api/banners/${id}`,
  },
  MASTER_DATA: {
    GENRES: "/api/master-data/genres",
    COUNTRIES: "/api/master-data/countries",
    LANGUAGES: "/api/master-data/languages",
    CERTIFICATIONS: "/api/master-data/certifications",
    PRODUCTION_TYPES: "/api/master-data/production-types",
  },
  WATCHLIST: {
    BASE: "/api/watchlist",
    CHECK: (movieId: string) => `/api/watchlist/check?movieId=${movieId}`,
    TOGGLE: "/api/watchlist/toggle",
  },
  REVIEWS: {
    BASE: "/api/reviews",
    BY_ID: (id: string) => `/api/reviews/${id}`,
  },
  ADMIN: {
    METRICS: "/api/admin/metrics",
    USERS: "/api/admin/users",
    USER_ROLE: (id: string) => `/api/admin/users/${id}/role`,
    USER_STATUS: (id: string) => `/api/admin/users/${id}/status`,
  },
} as const;
```

---

## 4. Theme & Token Architecture (Light & Dark Mode)

### 4.1 CSS Custom Properties (`src/app/globals.css`)
All colors are defined as HSL values for seamless theme inversion:

```css
@layer base {
  :root {
    --background: 220 20% 98%;
    --foreground: 224 71.4% 4.1%;
    --card: 0 0% 100%;
    --card-foreground: 224 71.4% 4.1%;
    --popover: 0 0% 100%;
    --popover-foreground: 224 71.4% 4.1%;
    --primary: 38 92% 50%; /* Electric Cinema Amber */
    --primary-foreground: 0 0% 100%;
    --secondary: 220 14.3% 95.9%;
    --secondary-foreground: 220.9 39.3% 11%;
    --muted: 220 14.3% 95.9%;
    --muted-foreground: 220 8.9% 46.1%;
    --accent: 199 89% 48%; /* Cyber Cyan */
    --accent-foreground: 0 0% 100%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 20% 98%;
    --border: 220 13% 91%;
    --input: 220 13% 91%;
    --ring: 38 92% 50%;
    --radius: 0.75rem;
  }

  .dark {
    --background: 224 71% 4%; /* Deep Midnight Obsidian */
    --foreground: 210 20% 98%;
    --card: 224 65% 7%;
    --card-foreground: 210 20% 98%;
    --popover: 224 65% 7%;
    --popover-foreground: 210 20% 98%;
    --primary: 38 92% 50%; /* Radiant Cinema Amber */
    --primary-foreground: 224 71% 4%;
    --secondary: 215 27.9% 16.9%;
    --secondary-foreground: 210 20% 98%;
    --muted: 215 27.9% 14%;
    --muted-foreground: 217.9 10.6% 64.9%;
    --accent: 199 89% 48%; /* Neon Cyber Cyan */
    --accent-foreground: 224 71% 4%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 20% 98%;
    --border: 215 27.9% 16.9%;
    --input: 215 27.9% 16.9%;
    --ring: 38 92% 50%;
  }
}
```

### 4.2 Tailwind Config Integration (`tailwind.config.ts`)
Colors map directly to the variables without hardcoded values:

```typescript
colors: {
  border: "hsl(var(--border))",
  input: "hsl(var(--input))",
  ring: "hsl(var(--ring))",
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  primary: {
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))",
  },
  secondary: {
    DEFAULT: "hsl(var(--secondary))",
    foreground: "hsl(var(--secondary-foreground))",
  },
  destructive: {
    DEFAULT: "hsl(var(--destructive))",
    foreground: "hsl(var(--destructive-foreground))",
  },
  muted: {
    DEFAULT: "hsl(var(--muted))",
    muted: "hsl(var(--muted))",
    foreground: "hsl(var(--muted-foreground))",
  },
  accent: {
    DEFAULT: "hsl(var(--accent))",
    foreground: "hsl(var(--accent-foreground))",
  },
  card: {
    DEFAULT: "hsl(var(--card))",
    foreground: "hsl(var(--card-foreground))",
  },
}
```

---

## 5. Coding Standards & Component Best Practices

### 5.1 Strict TypeScript
- `noImplicitAny: true`, `strict: true`.
- Zero usage of `any` — every request, response, and component prop must have an explicit interface or Zod inferred type.
- Shared database entities must be exported from `src/types/`.

### 5.2 Form Handling & Validation
- Every input form must use `react-hook-form` connected to a `zod` schema via `@hookform/resolvers/zod`.
- No inline form validation or unvalidated `req.json()` calls on the server.
- Server route handlers must parse payloads using `schema.safeParse(await req.json())` and return structured HTTP 400 responses on failure.

### 5.3 Error Handling & Response Consistency
Every API route must return a typed response using a unified standard envelope:
```typescript
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}
```

### 5.4 Component Separation Rule
- **Server Components (Default)**: Fetch data, render HTML statically or on the server. No hooks (`useState`, `useEffect`).
- **Client Components (`'use client'`)**: Only when interactivity is required (forms, modals, theme toggling, event handlers, client filters). Keep client boundary as low in the component tree as possible.

---

## 6. Verification Checklist Before Any Commit
- [ ] No hardcoded colors (hex, rgb) in class names or styles?
- [ ] No hardcoded URLs or `/api/...` strings? (All from `ENDPOINTS`?)
- [ ] No arbitrary font sizes (`text-[..px]`)?
- [ ] All UI primitives sourced from `src/components/ui/` (shadcn)?
- [ ] Light mode and Dark mode tested and fully readable with zero contrast flaws?
- [ ] Mobile responsive layout tested at 360px, 768px, 1024px, and 1440px?
- [ ] TypeScript compiles cleanly with zero warnings (`tsc --noEmit`)?
