# CineTrack — Master Task-Wise Project Roadmap (`tasks.md`)

> **Guiding Principle**: Development strictly proceeds **one task at a time**. No bulk or hurried coding. Each task is planned, implemented, tested, and verified against defined acceptance criteria before moving forward.

---

## CineTrack V1 — Infrastructure Baseline (Free Tier)

| Component | Architecture & Hosting Standard | Constraint / Decision |
| :--- | :--- | :--- |
| **Database** | MongoDB Atlas (Free Tier M0) | Node.js runtime only; connection pool caching singleton |
| **Image Hosting** | Manual HTTPS URLs | Stored as strings; permissive query-param support; safe URL validation |
| **Video Hosting** | YouTube / Vimeo URLs | Embedded via responsive player lightboxes |
| **Cloud Storage (S3 / R2)** | **Not required** | Zero cloud storage bills; zero S3/bucket configuration |
| **Image CDN (Cloudinary)** | **Not required** | Zero external paid CDN dependencies |
| **External Movie APIs** | **Not required** | 100% manual curation; zero TMDb / IMDb API dependencies |
| **Environment Variables** | **Minimum required only** | `MONGODB_URI=` and `AUTH_SECRET=` initially |

---

## Phase Execution Overview

| Phase | Title | Scope | Dependencies | Status |
| :--- | :--- | :---: | :--- | :---: |
| **Phase 1** | Project Initialization, Design System & Core Configuration | MVP | None | ✅ Completed |
| **Phase 2** | Database Layer, Connection Singleton & Domain Data Contracts | MVP | Phase 1 | ✅ Completed |
| **Phase 3** | Authentication, RBAC Engine & Super Admin Bootstrap | MVP | Phase 2 | ✅ Completed |
| **Phase 4** | Master Data Management (Taxonomy Engine) | MVP | Phase 3 | ✅ Completed |
| **Phase 5** | People & Talent Directory Module | MVP | Phase 4 | ✅ Completed |
| **Phase 6** | Company Management (Production & Distribution) | MVP | Phase 4 | ✅ Completed |
| **Phase 7** | Movie Management Studio & Multi-Region Release Engine | MVP | Phase 4, 5, 6 | ⏳ Pending |
| **Phase 8** | Promotional Banner & Carousel Engine | MVP | Phase 7 | ⏳ Pending |
| **Phase 9** | Admin Dashboard Analytics, User Administration & Audit Logs | MVP | Phase 3, 7, 8 | ⏳ Pending |
| **Phase 10**| Public Discovery Homepage & Responsive Hero Showcase | MVP | Phase 7, 8 | ⏳ Pending |
| **Phase 11**| Global Movie Catalog, Search & Region-Aware Facet Filtering | MVP | Phase 4, 7 | ⏳ Pending |
| **Phase 12**| Movie Details Presentation, Media Lightbox & Regional Schedules | MVP | Phase 7 | ⏳ Pending |
| **Phase 13**| Talent & Person Profiles with Categorized Filmography | MVP | Phase 5, 7 | ⏳ Pending |
| **Phase 14**| User Watchlist, Independent Ratings/Reviews & Final QA | MVP | Phase 3, 7, 12 | 🔄 In Progress |

---

## Detailed Phase & Task Specifications

### Phase 1: Project Initialization, Design System & Core Configuration
- **Status**: ✅ **Completed**
- **Objective**: Establish the Next.js 16 (App Router) foundation, strict path aliases, design system with Light/Dark mode tokens, centralized typography, centralized colors, and unified API contracts adhering to `rules.md`.
- **Dependencies**: None.

- [x] **Task 1.1: Project Scaffolding**
  - **Classification**: MVP | **Complexity**: S
  - Initialized Next.js 16 (App Router) with TypeScript, ESLint, and PostCSS.
  - Configured `tsconfig.json` with strict path aliases (`@/*`).
  - Cleaned initial boilerplate and verified production build with zero errors.
- [x] **Task 1.2: Design Tokens & Tailwind Theme Setup**
  - **Classification**: MVP | **Complexity**: S
  - Created centralized `src/constants/colors.ts` and `src/constants/typography.ts`.
  - Configured `src/app/globals.css` with semantic HSL CSS variables for Light & Dark mode.
  - Enforced zero static/hex colors and zero arbitrary font sizes (`text-[..px]`).
- [x] **Task 1.3: shadcn/ui Foundation & ThemeProvider**
  - **Classification**: MVP | **Complexity**: S
  - Configured `components.json` for shadcn/ui.
  - Installed utility dependencies (`clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`, `next-themes`).
  - Created base shadcn primitives: `Button`, `Badge`, `Card`, and `DropdownMenu`.
  - Implemented `ThemeProvider` and interactive `ThemeToggle` (Light, Dark, System modes).
- [x] **Task 1.4: Core Architecture Files**
  - **Classification**: MVP | **Complexity**: S
  - Created `src/config/endpoints.ts` with complete centralized route registry (zero static strings).
  - Created `src/config/site.ts` with global branding and navigation configuration.
  - Created standard API response envelope interfaces (`ApiResponse<T>`, `PaginatedResponse<T>`).
  - Verified TypeScript compilation with zero errors (`tsc --noEmit`).

---

### Phase 2: Database Layer, Connection Singleton & Domain Data Contracts
- **Status**: ✅ **Completed**
- **Objective**: Implement a resilient MongoDB Atlas connection singleton restricted strictly to Node.js runtime, configure clean Mongoose schemas for all 13 core collections, enforce consistent foreign key reference naming (`countryId`, `movieId`, `personId`, `companyId`, `industryId`, etc.), define domain TypeScript models with global release fallbacks (`primaryReleaseDate`, `globalReleaseStatus`), and implement robust Zod validators that permit valid URLs with query parameters.
- **Dependencies**: Phase 1.
- **Runtime Constraint**: All Mongoose database models and connections must execute exclusively in the Node.js runtime (`export const runtime = 'nodejs'`).
- **Required Collections (13 Models)**:
  1. `users`
  2. `countries` (Global countries registry)
  3. `film_industries` (Distinct from countries: Bollywood, Tollywood, Hollywood, Nollywood, Chungmuro, etc., linked via `countryId`)
  4. `master_data` (genres, languages, certifications, production types)
  5. `people` (talent directory)
  6. `companies` (unified production & distribution entities)
  7. `movies` (core metadata, publication status, rating aggregates, `primaryReleaseDate`, `globalReleaseStatus`)
  8. `movie_releases` (country-specific release events with type-specific lifecycle statuses)
  9. `movie_credits` (relational bridge between movies and people)
  10. `banners` (promotional carousel)
  11. `watchlists` (user bookmarks by status)
  12. `ratings` (independent 1-10 star scores)
  13. `reviews` (independent written commentary & moderation status)
  14. `audit_logs` (append-only administrative action ledger)

#### Tasks:
- [x] **Task 2.1: MongoDB Connection Singleton & Environment Verification**
  - **Classification**: MVP | **Complexity**: S
  - Implemented `src/lib/db/mongodb.ts` connection singleton with connection caching (`globalWithMongoose`).
  - Added connection options (`bufferCommands: false`, `maxPoolSize: 10`) for Node.js runtime.
  - Created `.env.example` and `.env.local` configured with database `cinetrack`.
  - Created test verification script `scripts/test-db-connection.ts` and npm script `npm run test:db`.
  - Verified connection singleton logic and TypeScript compilation with zero errors.
- [x] **Task 2.2: TypeScript Domain Interfaces & Release Status Lifecycle**
  - **Classification**: MVP | **Complexity**: M
  - Created 14 strongly typed domain contracts in `src/types/`: `user.ts`, `country.ts`, `film-industry.ts`, `master-data.ts`, `person.ts`, `company.ts`, `movie.ts`, `movie-release.ts`, `movie-credit.ts`, `banner.ts`, `rating.ts`, `review.ts`, `watchlist.ts`, and `audit-log.ts`.
  - Added barrel export in `src/types/index.ts`.
  - Enforced strict foreign key naming (`*Id`), type-specific release lifecycles, and global release fallbacks (`primaryReleaseDate`, `globalReleaseStatus`).
  - Verified clean TypeScript compilation with zero errors (`tsc --noEmit`).
- [x] **Task 2.3: Zod Validation Schemas (Safe URL & Entity Validators)**
  - **Classification**: MVP | **Complexity**: M
  - Created centralized Zod validation schemas in `src/lib/validations/`: `common.schema.ts`, `auth.schema.ts`, `taxonomy.schema.ts`, `talent-company.schema.ts`, `movie.schema.ts`, and `interaction.schema.ts`.
  - Implemented permissive yet safe HTTP/HTTPS URL validation supporting query parameters and tokens without static file extension restrictions.
  - Implemented automated test runner `scripts/test-validations.ts` verifying safe URLs, rating score boundaries (1–10), and password confirmation matching.
  - Verified clean TypeScript compilation and test execution with zero errors.
- [x] **Task 2.4: Mongoose Schemas & Query Indexing**
  - **Classification**: MVP | **Complexity**: L
  - Implemented all 14 typed Mongoose models in `src/lib/db/models/` with barrel export in `src/lib/db/models/index.ts`.
  - Configured unique constraints, text indexes (`movies`, `people`), and compound query indexes (`movie_releases`, `ratings`, `watchlists`, `reviews`, `audit_logs`).
  - Verified all 14 collections and indexes live against MongoDB Atlas (`cinetrack`) via `scripts/test-models-indexes.ts` and `tsc --noEmit`.

---

### Phase 3: Authentication, RBAC Engine & Super Admin Bootstrap
- **Status**: ✅ **Completed**
- **Objective**: Implement secure authentication, session management, role-based access control (`SUPER_ADMIN`, `ADMIN`, `USER`), account suspension safeguards, forgot-password flow, and a bootstrap script for the initial Super Admin. Next.js 16 `src/proxy.ts` handles preliminary route redirects, while every protected Server Action and Route Handler rigorously verifies authentication, account status, and role permissions.
- **Dependencies**: Phase 2.
- **Constraints**: No paid third-party auth services; secure HTTP-only cookies; password hashing with `bcryptjs`. Minimum required env vars: `MONGODB_URI`, `AUTH_SECRET`.

#### Tasks:
- [x] **Task 3.1: Password Hashing & Token/Session Engine**
  - **Classification**: MVP | **Complexity**: M
  - Implemented `src/lib/auth/password.ts` using `bcryptjs` (12 salt rounds).
  - Implemented `src/lib/auth/session.ts` using `jose` (`HS256` JWT signing/verification, role-based TTL: 7d for `USER`, 12h for `ADMIN`/`SUPER_ADMIN`) and HTTP-only `SameSite=Lax` cookie helpers.
  - Added `tokenVersion` to `SessionPayload` in `src/types/user.ts` for session invalidation support.
  - Verified password hashing, JWT verification, tamper rejection, and TypeScript compilation via `scripts/test-auth-core.ts` and `tsc --noEmit`.
- [x] **Task 3.2: Authentication Route Handlers & Password Management**
  - **Classification**: MVP | **Complexity**: M
  - Added `CHANGE_PASSWORD` & `RESET_PASSWORD` to `ENDPOINTS.AUTH` in `src/config/endpoints.ts`.
  - Created `src/lib/api-response.ts` and `src/lib/auth/rate-limit.ts` (sliding-window rate limiter).
  - Implemented `src/services/auth.service.ts` (`registerUser`, `loginUser`, `getAuthenticatedUser`, `changeUserPassword`) with live `status` and `tokenVersion` verification.
  - Created Node.js Route Handlers: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/session`, `/api/auth/me`, `/api/auth/change-password`.
  - Verified all auth flows and session invalidation via `scripts/test-auth-routes.ts` and `tsc --noEmit`.
- [x] **Task 3.3: Super Admin CLI Bootstrap Script**
  - **Classification**: MVP | **Complexity**: S
  - Created idempotent CLI script `scripts/seed-superadmin.ts` and `npm run seed:superadmin` in `package.json`.
  - Supports `--email=`, `--password=`, `--name=` CLI args or `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` env vars (defaults to `admin@cinetrack.com`).
  - Verified idempotent creation and duplicate-safe re-execution against MongoDB Atlas (`cinetrack`) and `tsc --noEmit`.
- [x] **Task 3.4: RBAC Server Action/Route Guards & Next.js 16 Proxy**
  - **Classification**: MVP | **Complexity**: M
  - Implemented Next.js 16 `src/proxy.ts` for preliminary route-level redirects (`/admin/*`, `/watchlist/*`, `/login`, `/register`, `/forgot-password`).
  - Implemented authoritative server-side guards in `src/lib/auth/guards.ts`: `requireAuth()`, `requireRole()`, `requireAdmin()`, `requireSuperAdmin()`, `assertNotLastSuperAdmin()`, and `handleGuardError()`.
  - Verified last-Super-Admin safeguard and TypeScript compilation via `scripts/test-rbac-guards.ts` and `tsc --noEmit`.
- [x] **Task 3.5: Public Auth UI (Login, Register & Password Recovery)**
  - **Classification**: MVP | **Complexity**: M
  - Updated `src/constants/colors.ts` and `src/app/globals.css` with Figma Light & Dark HSL design tokens.
  - Added shadcn/ui primitives: `Input`, `Label`, `Checkbox`, `Alert`, `Form` (`src/components/ui/`).
  - Created reusable `AuthShell`, `PasswordInput`, `LoginForm`, `RegisterForm`, and `ForgotPasswordForm` (`src/components/auth/`).
  - Created `/login`, `/register`, and `/forgot-password` pages matching the Figma split-screen editorial design with full responsiveness and Light/Dark mode support.
  - Verified clean TypeScript and Next.js production build (`next build --webpack`) with zero errors.

---

### Phase 4: Master Data Management (Taxonomy Engine)
- **Status**: ✅ **Completed**
- **Objective**: Build the centralized management engine for reusable global taxonomies with **Countries and Film Industries treated as distinct, linked entities** (e.g., Country: India $\rightarrow$ Industries: Bollywood, Tollywood, Kollywood), plus Genres, Languages, Certifications by Country, and Production Types. Strict reference integrity protects any master data item from deletion if referenced by any collection.
- **Dependencies**: Phase 3.

#### Tasks:
- [x] **Task 4.1: Master Data Backend Service & Reference Protection**
  - **Classification**: MVP | **Complexity**: M
  - Updated `ENDPOINTS.MASTER_DATA` in `src/config/endpoints.ts` with `BASE`, `BY_ID`, `FILM_INDUSTRIES`, and `FILM_INDUSTRY_BY_ID`.
  - Implemented `src/services/master-data.service.ts` with CRUD for Countries, Film Industries (linked via `countryId`), and Master Data items (`GENRE`, `LANGUAGE`, `CERTIFICATION`, `PRODUCTION_TYPE`).
  - Implemented Global Reference Integrity Protection blocking hard deletion when referenced by any collection.
  - Created admin-guarded Route Handlers under `src/app/api/master-data/*`.
  - Verified duplicate rejection, reference protection, and TypeScript compilation via `scripts/test-master-data.ts` and `tsc --noEmit`.
- [x] **Task 4.2: Master Data Seed Script (Global Curated Datasets)**
  - **Classification**: MVP | **Complexity**: S
  - Created idempotent `upsert` seed script `scripts/seed-master-data.ts` and `npm run seed:masterdata` in `package.json`.
  - Pre-seeded 36 countries, 13 film industries (linked to `countryId`), 22 genres, 26 languages, 19 regional certifications (MPAA, CBFC, BBFC, EIRIN), and 5 production types.
  - Verified idempotent execution twice against MongoDB Atlas (`cinetrack`) and `tsc --noEmit`.
- [x] **Task 4.3: Master Data Admin Management UI**
  - **Classification**: MVP | **Complexity**: M
  - Added shadcn/ui primitives: `Table`, `Dialog`, `Select`, `Skeleton`, `Switch` (`src/components/ui/`).
  - Created reusable no-sidebar `AdminShell` (`src/components/admin/admin-shell.tsx`) with top user pill, `ThemeToggle`, `STUDIO` badge, CineTrack brand, and floating bottom dock navigation, wired into protected `src/app/(admin)/admin/layout.tsx`.
  - Built `/admin/master-data` (`MasterDataManager` & `MasterDataModal`) with 6 category stat-tab cards, search, `All` / `Active Only` toggle, responsive table, Add/Edit modals, and reference-safe Delete confirmation dialog.
  - Verified clean TypeScript and Next.js production build (`next build --webpack`) with zero errors.

---

### Phase 5: People & Talent Directory Module
- **Status**: ✅ **Completed**
- **Objective**: Build the centralized, reusable talent directory (Actors, Actresses, Directors, Producers, Writers, Music Directors, Cinematographers, Editors, Crew) with duplicate detection, safe image URL rendering (supporting URLs without specific file extensions), and reusable talent selectors.
- **Dependencies**: Phase 4.

#### Tasks:
- [x] **Task 5.1: Talent Backend Service & CRUD Route Handlers**
  - **Classification**: MVP | **Complexity**: M
  - Implemented `src/services/person.service.ts` with paginated listing (`creditCount` aggregation), autocomplete search (`searchPeople`), duplicate detection (`409 Conflict`), and `MovieCredit` reference protection (`400 Bad Request`).
  - Created Route Handlers: `/api/people`, `/api/people/search`, and `/api/people/[id]` with `requireAdmin()` on all writes.
  - Verified CRUD, query-parameterized image URLs, autocomplete search, and TypeScript compilation via `scripts/test-people.ts` and `tsc --noEmit`.
- [x] **Task 5.2: Talent Admin Management UI & Reusable Talent Picker**
  - **Classification**: MVP | **Complexity**: M
  - Added `Textarea` primitive (`src/components/ui/textarea.tsx`) and `personClient` (`src/services/client/person.client.ts`).
  - Created `usePeople` (`src/hooks/usePeople.ts`) and `useTalentSearch` (`src/hooks/useTalentSearch.ts`) self-contained hooks with toast feedback and zero pagination (`?all=true`).
  - Built `/admin/people` (`PeopleManager` & `src/app/(admin)/admin/people/page.tsx`) matching the 12-column Figma split layout (role filter pills, search, table, inline Create/Edit Person card, reference-safe Delete modal).
  - Built reusable `TalentCombobox` (`src/components/admin/people/talent-combobox.tsx`) for movie credits.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 6: Company Management (Production & Distribution)
- **Status**: ✅ **Completed**
- **Objective**: Build a unified Company directory supporting `PRODUCTION`, `DISTRIBUTION`, or `BOTH` company types, manual logo URLs, country affiliations, duplicate detection, and unified `/api/companies` endpoints.
- **Dependencies**: Phase 4.

#### Tasks:
- [x] **Task 6.1: Company Backend Service & Unified `/api/companies` Endpoints**
  - **Classification**: MVP | **Complexity**: S
  - Implemented `src/services/company.service.ts` supporting `PRODUCTION`, `DISTRIBUTION`, and `BOTH` types, unpaginated (`?all=true`) & paginated listing, `referenceCount` aggregation (`productionCompanyIds` + `distributorId`), autocomplete search, duplicate name rejection (`409 Conflict`), and reference integrity protection (`400 Bad Request`).
  - Created Route Handlers: `/api/companies`, `/api/companies/search`, and `/api/companies/[id]` with `requireAdmin()` on all writes.
  - Verified CRUD, duplicate check, `BOTH` search matching, and TypeScript compilation via `scripts/test-companies.ts` and `tsc --noEmit`.
- [x] **Task 6.2: Company Admin Management UI & Company Combobox**
  - **Classification**: MVP | **Complexity**: M
  - Created `companyClient` (`src/services/client/company.client.ts`), `useCompanies` (`src/hooks/useCompanies.ts`), and `useCompanySearch` (`src/hooks/useCompanySearch.ts`) with toast notifications and zero pagination (`?all=true`).
  - Built `/admin/companies` (`CompaniesManager` & `src/app/(admin)/admin/companies/page.tsx`) with full-width directory table, type filter pills (`All`, `Production`, `Distribution`, `Both`), search, Add/Edit Company popup modal, and reference-safe Delete confirmation dialog.
  - Built reusable `CompanyCombobox` (`src/components/admin/companies/company-combobox.tsx`) for movie production companies and regional distributors.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 7: Movie Management Studio & Multi-Region Release Engine
- **Status**: ✅ **Completed**
- **Objective**: Build the central administrative movie studio featuring a multi-tab builder, decoupled publication status (`Draft`, `Published`, `Archived`), global release fallbacks (`primaryReleaseDate`, `globalReleaseStatus`), separate `MovieRelease` records with type-specific statuses, duplicate release prevention, linked `MovieCredit` records, and manual media URL management.
- **Dependencies**: Phase 4, Phase 5, Phase 6.

#### Tasks:
- [x] **Task 7.1: Movie & Regional Release Backend Services**
  - **Classification**: MVP | **Complexity**: L
  - **Backend / Database**: Implement `src/services/movie.service.ts` and `src/services/movie-release.service.ts`:
    - Create movie with auto-generated unique slug.
    - Persist core metadata, `primaryReleaseDate`, and `globalReleaseStatus` on Movie.
    - Manage `MovieRelease` collection entries with type-specific statuses:
      - `THEATRICAL`: `PLANNED`, `UPCOMING`, `NOW_SHOWING`, `ENDED`, `POSTPONED`, `CANCELLED`
      - `DIGITAL_STREAMING`: `PLANNED`, `UPCOMING`, `STREAMING_NOW`, `DELISTED`, `POSTPONED`, `CANCELLED`
      - `FESTIVAL_PREMIERE`: `PLANNED`, `SCHEDULED`, `PREMIERED`, `CONCLUDED`, `POSTPONED`, `CANCELLED`
      - `PHYSICAL_MEDIA`: `PLANNED`, `UPCOMING`, `AVAILABLE`, `OUT_OF_PRINT`, `POSTPONED`, `CANCELLED`
    - **Duplicate Release Prevention**: Enforce rule that a movie cannot have duplicate release records for the identical `movieId + countryId + releaseType`.
    - Status management: Publication (`DRAFT`, `PUBLISHED`, `ARCHIVED`) strictly separate from theatrical/release status.
    - Safe archive and restore logic.
  - **Testing & Verification**: Attempt adding duplicate release record (rejected with 409); verify saving a draft movie does not expose it to public endpoints; verify global fallback date does not mark the film as showing in every country.
  - **Deliverables**: `src/services/movie.service.ts`, `src/services/movie-release.service.ts`, `src/app/api/movies/route.ts`, `src/app/api/movies/[id]/route.ts`, `src/app/api/movies/[id]/releases/route.ts`.
  - **Acceptance Criteria**: Non-admins receive 404 for draft/archived movies.
- [x] **Task 7.2: Movie Credits Service**
  - **Classification**: MVP | **Complexity**: M
  - Added `CREDITS` & `CREDIT_BY_ID` to `ENDPOINTS.MOVIES` (`src/config/endpoints.ts`) and `movieCreditBodySchema` / `batchMovieCreditsSchema` (`src/lib/validations/movie.schema.ts`).
  - Implemented `src/services/movie-credit.service.ts` (`listMovieCredits`, `addMovieCredit`, `batchReplaceMovieCredits`, `updateMovieCredit`, `removeMovieCredit`) with deterministic `billingOrder` sorting and draft/archived visibility checks.
  - Created Route Handlers: `src/app/api/movies/[id]/credits/route.ts` (`GET`, `POST`, `PUT`) and `src/app/api/movies/[id]/credits/[creditId]/route.ts` (`PATCH`, `DELETE`) guarded by `requireAdmin()` on writes.
  - Verified deterministic ordering, batch reorder, non-admin `404` on draft movies, Person preservation on credit removal, and TypeScript compilation via `scripts/test-movie-credits.ts` and `tsc --noEmit`.
- [x] **Task 7.3: Multi-Section Movie Builder & Draft Preview UI (`/admin/movies/new`, `/admin/movies/[id]/edit`, `/admin/movies/[id]/preview`)**
  - **Classification**: MVP | **Complexity**: L
  - Created `movieClient` (`src/services/client/movie.client.ts`), `useMovieForm` (`src/hooks/useMovieForm.ts`), and `useMoviePreview` (`src/hooks/useMoviePreview.ts`) with Zod validation, toast feedback, and `ROUTES.ADMIN.MOVIE_PREVIEW`.
  - Built 12-column Bento `MovieEditor` (`src/components/admin/movies/movie-editor.tsx`) for `/admin/movies/new` and `/admin/movies/[id]/edit` covering Basic Information, Cast & Crew Credits (`TalentCombobox`), Multi-Country Releases (`RELEASE_STATUSES_BY_TYPE`, `CompanyCombobox`), Media URLs, Companies & Taxonomy, Publishing & SEO, and Danger Zone archive/restore.
  - Built `MoviePreview` (`src/components/admin/movies/movie-preview.tsx`) at `/admin/movies/[id]/preview` with draft warning banner, hero backdrop/poster, cast & crew chips, country releases card, and one-click Publish Now.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.
- [x] **Task 7.4: Movie Management Table (`/admin/movies`)**
  - **Classification**: MVP | **Complexity**: M
  - Created `useMoviesInventory` (`src/hooks/useMoviesInventory.ts`) loading all movies (`?all=true`) and master data without pagination.
  - Built `MoviesInventory` (`src/components/admin/movies/movies-inventory.tsx`) at `src/app/(admin)/admin/movies/page.tsx` with publication status pills (`All`, `Published`, `Draft`, `Archived`), Industry dropdown filter, debounced search, poster thumbnails, release summary, and quick actions (`Preview`, `Edit`, `Publish`, `Unpublish`, `Archive`, `Restore`).
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 8: Promotional Banner & Carousel Engine
- **Status**: ✅ **Completed**
- **Objective**: Build promotional banner management for the public hero section supporting desktop/mobile image URLs, movie linking, custom display ordering, scheduling windows, and active/inactive toggles.
- **Dependencies**: Phase 7.

#### Tasks:
- [x] **Task 8.1: Banner Backend Service & Route Handlers**
  - **Classification**: MVP | **Complexity**: S
  - Added `bannerReorderSchema` (`src/lib/validations/interaction.schema.ts`) and implemented `src/services/banner.service.ts` (`listBannersAdmin`, `listActiveBanners`, `getBannerById`, `createBanner`, `updateBanner`, `deleteBanner`, `reorderBanners`) with `startDate <= endDate` validation and active date-window filtering.
  - Created Route Handlers: `src/app/api/banners/route.ts` (`GET`, `POST`), `src/app/api/banners/active/route.ts` (`GET`), `src/app/api/banners/[id]/route.ts` (`GET`, `PATCH`, `DELETE`), and `src/app/api/banners/reorder/route.ts` (`PATCH`), guarded by `requireAdmin()` on admin/write endpoints with `revalidateTag("banners", "max")`.
  - Verified date-window filtering, inactive/expired/future exclusion, reordering, and TypeScript compilation via `scripts/test-banners.ts`, `next typegen`, and `tsc --noEmit`.
- [x] **Task 8.2: Banner Management Admin UI**
  - **Classification**: MVP | **Complexity**: M
  - Created `bannerClient` (`src/services/client/banner.client.ts`) and `useBanners` (`src/hooks/useBanners.ts`) with Zod validation, toast notifications, active/disabled toggling, and display order reordering.
  - Built `/admin/banners` (`BannersManager` in `src/components/admin/banners/banners-manager.tsx` & `src/app/(admin)/admin/banners/page.tsx`) with 16:9 banner preview cards, schedule status badges (`Active`, `Scheduled`, `Expired`, `Disabled`), up/down display order controls, Add/Edit Banner popup modal (`DialogHeader`/`DialogBody`/`DialogFooter`), and Delete confirmation dialog.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 9: Admin Dashboard Analytics, User Administration & Audit Logs
- **Status**: ✅ **Completed**
- **Objective**: Build the executive analytics dashboard, user governance module (role assignment, account suspension, session invalidation), and immutable administrative audit log tracking that cannot be deleted or modified by ordinary admins.
- **Dependencies**: Phase 3, Phase 7, Phase 8.

#### Tasks:
- [x] **Task 9.1: Analytics Dashboard & Statistics Service**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implemented `src/services/analytics.service.ts` (`getAdminDashboardMetrics`) and `src/app/api/admin/metrics/route.ts` (`GET`, `requireAdmin()`).
  - **Frontend**: Created `analyticsClient` (`src/services/client/analytics.client.ts`), `useAdminDashboard` (`src/hooks/useAdminDashboard.ts`), and `AdminDashboard` Bento UI (`src/components/admin/dashboard/admin-dashboard.tsx`, `src/app/(admin)/admin/page.tsx`) with Total Cataloged Movies split bar, Release Pipeline, Community & Directory stats, Recently Added Movies filterable table, and Recent Activity audit feed.
  - Verified via `scripts/test-analytics.ts`, `next typegen`, and `tsc --noEmit` with zero errors.
- [x] **Task 9.2: User Management & RBAC Governance (Super Admin)**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Added `userRoleUpdateSchema` & `userStatusUpdateSchema` (`src/lib/validations/auth.schema.ts`), implemented `src/services/user-admin.service.ts` (`listUsersAdmin`, `getUserByIdAdmin`, `updateUserRoleAdmin`, `updateUserStatusAdmin`) with `assertNotLastSuperAdmin` safeguard, `tokenVersion` session invalidation, and `ROLE_CHANGE` / `STATUS_CHANGE` audit logging. Created `requireSuperAdmin()`-guarded routes at `/api/admin/users`, `/api/admin/users/[id]`, `/api/admin/users/[id]/role`, and `/api/admin/users/[id]/status`.
  - **Frontend**: Created `userAdminClient` (`src/services/client/user-admin.client.ts`), `useUserManagement` (`src/hooks/useUserManagement.ts`), and `UserManagement` Bento UI (`src/components/admin/users/user-management.tsx`, `src/app/(admin)/admin/users/page.tsx`) with Super Admin sub-view switcher, account/role/governance summary cards, role/status filter pills, search, and confirmation dialog for Promote/Demote and Suspend/Activate.
  - Verified via `scripts/test-admin-governance.ts`, `next typegen`, and `tsc --noEmit` with zero errors.
- [x] **Task 9.3: Immutable Administrative Audit Logging**
  - **Classification**: MVP | **Complexity**: S
  - **Backend**: Implemented append-only `src/services/audit.service.ts` (`recordAuditLog`, `listAuditLogs`) and read-only `GET /api/admin/audit-logs` (`requireSuperAdmin()`). Zero update/delete routes exposed.
  - **Frontend**: Created `useAuditLogs` (`src/hooks/useAuditLogs.ts`) and `AuditLogsView` (`src/components/admin/audit-logs/audit-logs-view.tsx`, `src/app/(admin)/admin/audit-logs/page.tsx`) with recorded-events summary, category breakdown, category filter pills (`All`, `Catalog`, `Governance`, `Moderation`), and immutable activity ledger table.
  - Verified via `scripts/test-admin-governance.ts`, `next typegen`, and `tsc --noEmit` with zero errors.

---

### Phase 10: Public Discovery Homepage & Responsive Hero Showcase
- **Status**: ✅ **Completed**
- **Objective**: Build the public-facing homepage featuring an interactive hero banner carousel, curated movie carousels (Trending, Now Showing, Upcoming, Top Rated), genre ribbons, and full responsive shell (Corner HUD, Floating Bottom Dock, Footer).
- **Dependencies**: Phase 7, Phase 8.

#### Tasks:
- [x] **Task 10.1: Responsive Hero Banner Carousel & Trailer Lightbox**
  - **Classification**: MVP | **Complexity**: M
  - Built `HeroCarousel` (`src/components/home/hero-carousel.tsx`) as a 50/50 editorial split stage with active banner integration (`ENDPOINTS.BANNERS.ACTIVE`), published-movie fallback, 6s auto-slide with pause-on-hover, animated slide transitions, 4 interactive thumbnail switchers, `Explore Film` CTA, and `TrailerModal` (`src/components/movies/trailer-modal.tsx`) supporting YouTube/Vimeo embeds.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.
- [x] **Task 10.2: Curated Homepage Sections & Taxonomy Mosaic**
  - **Classification**: MVP | **Complexity**: M
  - Created `publicHomeClient` (`src/services/client/public-home.client.ts`), `usePublicHome` (`src/hooks/usePublicHome.ts`), and `PublicHomepage` (`src/components/home/public-homepage.tsx`, `src/app/page.tsx`).
  - Built `NowShowingIndex` (interactive numbered list + live crossfading poster/synopsis preview), `UpcomingTimeline`, `TopRatedRanked` (`#1–#5` overlapping ranked posters), and `TaxonomyMosaic` (colorful genre pills + 6 film industry image tiles).
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.
- [x] **Task 10.3: Global Corner HUD, Floating Bottom Dock & Footer**
  - **Classification**: MVP | **Complexity**: M
  - Created `useCurrentUser` (`src/hooks/useCurrentUser.ts`), `CornerHud` (`src/components/shared/corner-hud.tsx`) with `⌘K` spotlight search dialog, `ThemeToggle`, auth/studio links, `BottomDock` (`src/components/shared/bottom-dock.tsx`), `PublicFooter` (`src/components/shared/footer.tsx`), and `PublicShell` (`src/components/shared/public-shell.tsx`).
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 11: Global Movie Catalog, Search & Region-Aware Facet Filtering
- **Status**: ✅ **Completed**
- **Objective**: Build the comprehensive movie catalog browsing page with instant debounced search, multi-facet filtering (Release Status mapped across theatrical and digital types, Genre, Country, Industry, Language, Year, Production Type), regional release awareness, and responsive card grid.
- **Dependencies**: Phase 4, Phase 7.

#### Tasks:
- [x] **Task 11.1: Catalog Query Backend Service & Facet Aggregation**
  - **Classification**: MVP | **Complexity**: L
  - Added `ENDPOINTS.MOVIES.CATALOG` (`src/config/endpoints.ts`) and `catalogQuerySchema` (`src/lib/validations/movie.schema.ts`).
  - Implemented `src/services/catalog.service.ts` (`queryMovieCatalog`) and `src/app/api/movies/catalog/route.ts` (`GET`) serving `PUBLISHED` movies only, with unified search (title, originalTitle, credited Person names, Production & Distribution Company names), region-aware `countryId` + `status` mapping (`now-showing`, `upcoming`, `released`), `personId` + `department` filtering, `companyId` filtering, `genres` / `industryId` / `originalLanguage` / `year` / `productionType` facets, sorting (`newest`, `oldest`, `rating`, `title_asc`, `title_desc`), and `PaginationMeta`.
  - Verified draft exclusion, director/music-director/company search, department-scoped filtering, and territory-aware release status matching via `scripts/test-catalog.ts`, `next typegen`, and `tsc --noEmit`.
- [x] **Task 11.2: Catalog Discovery UI & Filter Matrix (`/movies`)**
  - **Classification**: MVP | **Complexity**: L
  - Created `catalogClient` (`src/services/client/catalog.client.ts`) and `useMovieCatalog` (`src/hooks/useMovieCatalog.ts`) with URL-synced filter state (`router.replace`), 300ms debounced search, grouped Spotlight suggestions (`Movies`, `Talent`, `Production Houses`), and pagination.
  - Built `MovieDiscovery` (`src/components/movies/movie-discovery.tsx`, `src/app/(public)/movies/page.tsx`) with Unified Command Row, segmented status tabs, animated Spotlight Search dropdown, expandable Filter Matrix tray (Genres, Country, Industry, Language, Production Type, Year, Role-scoped Talent via `TalentCombobox`, Production House via `CompanyCombobox`), active filter chips, 6-column responsive poster grid with slide-up Quick-Peek overlay, and pagination.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 12: Movie Details Presentation, Media Lightbox & Regional Schedules
- **Status**: ✅ **Completed**
- **Objective**: Build the dynamic movie details page with an immersive backdrop hero, trailer modal lightbox, complete cast and crew credits, multi-country release schedule table, production entities, and related movie suggestions.
- **Dependencies**: Phase 7.

#### Tasks:
- [x] **Task 12.1: Movie Details Aggregation Service & Route Handler**
  - **Classification**: MVP | **Complexity**: M
  - Implemented `src/services/movie-details.service.ts` (`getMovieDetailsBySlug`) and `src/app/api/movies/slug/[slug]/route.ts` (`GET` at `ENDPOINTS.MOVIES.BY_SLUG(slug)`) returning `{ movie, credits, releases, similarMovies }` with parallel lean queries and `404` protection on non-published titles for non-admins.
  - Verified published aggregation, draft `404` for guests, and admin draft preview via `scripts/test-movie-details.ts`, `next typegen`, and `tsc --noEmit`.
- [x] **Task 12.2: Movie Details Page UI (`/movies/[slug]`)**
  - **Classification**: MVP | **Complexity**: L
  - Created `movieDetailsClient` (`src/services/client/movie-details.client.ts`), `useMovieDetails` (`src/hooks/useMovieDetails.ts`), and `MovieDetailsView` (`src/components/movies/movie-details-view.tsx`) with `PublicShell` (`noTopPadding`), sticky Collector's Sleeve (poster, score, trailer play disc, watchlist trigger, clickable production company pills), Director & Music Director spotlight cards, full cast/crew pills linking to `/people/[id]`, Trailer & Photo Gallery lightboxes, Perforated Country Release Tickets, and Similar Movies strip.
  - Wired `src/app/(public)/movies/[slug]/page.tsx` with `generateMetadata()` for dynamic SEO title, description, and OpenGraph artwork.
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 13: Talent & Person Profiles with Categorized Filmography
- **Status**: ✅ **Completed**
- **Objective**: Build the dedicated person profile page displaying biographical details, headshot, social links, and dynamically aggregated filmography grouped chronologically by role.
- **Dependencies**: Phase 5, Phase 7.

#### Tasks:
- [x] **Task 13.1: Person Profile & Filmography Aggregation Service**
  - **Classification**: MVP | **Complexity**: M
  - Implemented `src/services/person-details.service.ts` (`getPersonFilmography`) and `src/app/api/people/[id]/credits/route.ts` (`GET` at `ENDPOINTS.PEOPLE.CREDITS(id)`) returning `{ person, credits, grouped, stats }` with `PUBLISHED`-only filtering, chronological release-date descending sort, and role grouping (`acting`, `directing`, `music`, `writing`, `production`, `crew`).
  - Verified draft exclusion, chronological ordering, and role grouping via `scripts/test-person-details.ts`, `next typegen`, and `tsc --noEmit`.
- [x] **Task 13.2: Person Profile Page UI (`/people/[id]`)**
  - **Classification**: MVP | **Complexity**: M
  - Created `personDetailsClient` (`src/services/client/person-details.client.ts`), `usePersonProfile` (`src/hooks/usePersonProfile.ts`), and `PersonProfileView` (`src/components/people/person-profile-view.tsx`, `src/app/(public)/people/[id]/page.tsx`) with sticky 4-column Talent Dossier (3:4 portrait with initials fallback, profession pills, native script/country/DOB line, expandable biography, 3-stat career strip) and 8-column 35mm Filmography Reel with role tabs (`All`, `Directing`, `Music`, `Acting`, `Writing`, `Producing`, `Crew`).
  - Verified route types and TypeScript compilation (`next typegen`, `tsc --noEmit`) with zero errors.

---

### Phase 14: User Watchlist, Independent Ratings/Reviews & Final QA
- **Status**: 🔄 **In Progress** (Tasks 14.1–14.3 Complete; 14.4 Pending)
- **Objective**: Implement personal user watchlists with status filtering, independent ratings (1-10 stars) with dual-write aggregate consistency and recalculation mechanisms, written review submission, review reporting, and admin moderation, followed by end-to-end integration testing and quality assurance.
- **Dependencies**: Phase 3, Phase 7, Phase 12.

#### Tasks:
- [x] **Task 14.1: Watchlist Backend Service & User UI**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implemented `src/services/watchlist.service.ts` (`listUserWatchlist`, `checkWatchlistStatus`, `toggleWatchlist`) and `requireAuth()`-guarded routes at `/api/watchlist`, `/api/watchlist/check`, and `/api/watchlist/toggle` (`PLAN_TO_WATCH` / `WATCHED`, `PUBLISHED`-only movie enforcement). Verified via `scripts/test-phase14-backend.ts`, `next typegen`, and `tsc --noEmit`.
  - **Frontend**: Created `watchlistClient` (`src/services/client/watchlist.client.ts`), `useWatchlistButton` & `useWatchlistPage` hooks, reusable `WatchlistButton` dropdown (Plan to Watch / Watched / Remove) wired into `/movies/[slug]`'s Collector's Sleeve, and the full `/watchlist` page (`WatchlistView`) with status filter tabs and poster grid. Added `/watchlist` + `/account` to `src/proxy.ts` protected prefixes.
- [x] **Task 14.2: Independent Ratings Engine & Aggregate Consistency**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Added `ENDPOINTS.RATINGS` (`src/config/endpoints.ts`), implemented `src/services/rating.service.ts` (`upsertRating`, `deleteRating`, `getMovieRatingSummary`, `recalculateMovieRatingAggregates`) with MongoDB multi-document transaction support and standalone fallback, plus `/api/ratings` (`GET`, `POST`, `DELETE`). Verified mathematical accuracy across create/update/delete via `scripts/test-phase14-backend.ts`.
  - **Frontend**: Created `ratingClient` (`src/services/client/rating.client.ts`), `useMovieRating` hook, and `RatingPanel` (`src/components/movies/rating-panel.tsx`) — interactive 10-star selector + live score distribution bars — wired into `/movies/[slug]`'s sticky sidebar.
- [x] **Task 14.3: Independent Reviews Engine, Reporting & Admin Moderation**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Added `ENDPOINTS.REVIEWS.REPORT` & `ENDPOINTS.ADMIN.REVIEWS*`, implemented `src/services/review.service.ts` (`listMovieReviews`, `listUserReviews`, `createReview`, `updateOwnReview`, `deleteReview`, `reportReview` auto-flagging at 3 reports, `listModerationReviews`, `moderateReview` with `MODERATE` audit log), and routes `/api/reviews`, `/api/reviews/[id]`, `/api/reviews/[id]/report`, `/api/reviews/user/[userId]`, `/api/admin/reviews`, `/api/admin/reviews/[id]`. Verified via `scripts/test-phase14-backend.ts`, `next typegen`, and `tsc --noEmit`.
  - **Frontend**: Created `reviewClient` (`src/services/client/review.client.ts`), `useMovieReviews` / `useUserReviews` / `useReviewModeration` hooks, and `ReviewsSection` (composer, spoiler curtain, edit/delete/report, pagination) wired into `/movies/[slug]`; new `/account` page (`AccountView`) with profile summary + review history; new `/admin/reviews` moderation table (`ReviewsModerationView`) with status filters and Restore/Remove actions — resolves the existing "Moderation" admin-dock link.
- [ ] **Task 14.4: Final End-to-End Quality Assurance & Compliance Audit**
  - **Classification**: MVP | **Complexity**: L
  - **Verification Checklist**:
    - [ ] Zero static colors (hex/rgb) anywhere in JSX or CSS across all pages.
    - [ ] Zero static endpoint strings; 100% network calls reference `ENDPOINTS`.
    - [ ] Zero arbitrary text sizes (`text-[..px]`); 100% adherence to `TYPOGRAPHY` scale.
    - [ ] Zero bespoke duplicate UI components; 100% shadcn/ui primitives.
    - [ ] Full Light Mode & Dark Mode contrast verification (zero unreadable text).
    - [ ] Mobile responsive layout verification at 360px, 412px, 768px, 1024px, 1440px.
    - [ ] Security audit: All admin routes reject unauthenticated and non-admin requests.
    - [x] Production build verification (`npx next build --webpack`) passes cleanly with zero warnings.
      - **Fixed**: `cacheComponents: true` requires every page in a dynamic route segment (`[slug]`, `[id]`) with no `generateStaticParams` to declare `export const instant = false`, opting it out of static-shell prerender validation (per Next.js 16 Cache Components docs). Applied to `src/app/(public)/movies/[slug]/page.tsx` and `src/app/(public)/people/[id]/page.tsx`. The stray `export const runtime = "nodejs"` exports that also conflicted with Cache Components had already been removed from API routes in-flight. Verified via `npx next build --webpack` (clean) and `tsc --noEmit` (zero errors).
  - **Deliverables**: Complete production-ready CineTrack V1 platform.
  - **Acceptance Criteria**: All automated tests pass; zero console errors or hydration warnings.

---

## CineTrack V2 — Post-MVP Enhancements

Raised after Phase 14 frontend completion: homepage clarity, budget/box-office data, top-collections rails, admin pagination, and director/hero filmography browsing. Planned as Phase 15, one task at a time per the guiding principle above.

### Phase 15: Box Office, Top Collections, Admin Pagination & Filmography Enhancements
- **Status**: 🔄 In Progress (Task 15.1 Complete)
- **Objective**: Add budget/box-office economics to the Movie model, surface "Top Collected" rails (yearly & all-time), retrofit server-side pagination into admin list views, add director/hero filmography browsing, and pass a homepage visual-clarity review.
- **Dependencies**: Phase 7 (Movie Management), Phase 10 (Homepage), Phase 9 (Admin tables).

#### Tasks:
- [x] **Task 15.1: Budget & Box-Office Fields**
  - **Classification**: Enhancement | **Complexity**: S
  - **Backend**: Added `budget`, `grossCollection` (worldwide gross), and `currency` (3-letter ISO code, default `USD`) to the `Movie` domain type (`src/types/movie.ts`), Mongoose schema (`src/lib/db/models/movie.model.ts`, plus a `{ publicationStatus: 1, grossCollection: -1 }` index for future top-collections queries), and `movieSchema` (`src/lib/validations/movie.schema.ts`). Wired into `createMovie` / `updateMovie` (`src/services/movie.service.ts`). All three fields are optional and nullable; recovery % is intentionally never persisted — always computed on read.
  - **Frontend**: Added a "Budget & Box Office" section (6) to the admin `MovieEditor` (`src/components/admin/movies/movie-editor.tsx`, renumbering subsequent sections to 7/8) and a public `BoxOfficeCard` (`src/components/movies/box-office-card.tsx`) — compact-currency budget/gross display with a computed recovery-%, progress bar, and profit/loss coloring — wired into `/movies/[slug]` between the release schedule and reviews.
  - **Verified**: `scripts/test-box-office.ts` (create with nulls, update + currency normalization, confirms recovery % is never stored, clear-back-to-null) against MongoDB Atlas; `tsc --noEmit` and `npx next build --webpack` both clean.
- [x] **Task 15.2: Top Collected Movies (Yearly & All-Time)**
  - **Classification**: Enhancement | **Complexity**: M
  - **Backend**: Added `"collection"` to `catalogSortEnum` (`src/lib/validations/movie.schema.ts`) and a matching `grossCollection: -1` branch in `buildSort` (`src/services/catalog.service.ts`); reused the existing `year` facet for "this year" scoping. When `sort=collection`, the query also filters to `grossCollection > 0` so unset movies never pad the ranking.
  - **Frontend**: Created `useTopCollections` (`src/hooks/useTopCollections.ts`, backed by `catalogClient.query`) and `TopCollectionsRail` (`src/components/home/top-collections-rail.tsx`) — a ranked horizontal rail with a "This Year" / "All-Time" toggle and compact-currency gross figures — wired into the homepage between Top Rated and the Taxonomy Mosaic. Also added "Top Collection" to the `/movies` catalog sort dropdown (`src/components/movies/movie-discovery.tsx`).
  - **Verified**: `scripts/test-top-collections.ts` (all-time ranking, zero-data exclusion, yearly scope excludes prior-year releases) against MongoDB Atlas; `tsc --noEmit` and `npx next build --webpack` both clean.
- [x] **Task 15.3: Admin List Pagination + Dropdown Infinite Scroll**
  - **Classification**: Enhancement | **Complexity**: M
  - **Backend**: Added `getMovieStatusCounts`/`getPersonRoleCounts`/`getCompanyTypeCounts` (`movie.service.ts`, `person.service.ts`, `company.service.ts`) plus `/api/movies/counts`, `/api/people/counts`, `/api/companies/counts` admin-guarded routes for tab badge counts. Added a `roleFilter` (`ACTORS`/`DIRECTORS`/`CREW`) grouping to `listPeople` and a `filmIndustryId` filter to `listMoviesAdmin`. Rewrote `searchPeople`/`searchCompanies` to accept `page` and return `{ items, hasMore }` (bypassing the `apiSuccess` envelope, like the reviews/catalog routes) instead of a bare capped array.
  - **Frontend**: Rewrote `useMoviesInventory`, `usePeople`, `useCompanies` from client-side filtering of a full `?all=true` list to real server pagination (`movieClient.listPaged` / `personClient.listPaged` / `companyClient.listPaged`, each backed by a raw-fetch client method that also reads `pagination`), with tab counts from the new counts endpoints. Added a shared `PaginationBar` (`src/components/shared/pagination-bar.tsx`) and wired it into `MoviesInventory`, `PeopleManager`, `CompaniesManager`. Added infinite scroll to the two admin autocomplete dropdowns: `useTalentSearch`/`useCompanySearch` now accumulate pages via `personClient.searchPaged`/`companyClient.searchPaged`, and `TalentCombobox`/`CompanyCombobox` trigger `loadMore` from an `IntersectionObserver` sentinel at the bottom of the dropdown list. Master Data was left as a full-list `?all=true` fetch (small, bounded dataset — pagination would add no value there).
  - **Verified**: `tsc --noEmit` and `npx next build --webpack` both clean after every edit batch.
- [ ] **Task 15.4: Director / Hero Filmography Browsing**
  - **Classification**: Enhancement | **Complexity**: M
  - Scope with the user: either a dedicated filmography filter/comparison view, or enhancements to the existing `/people/[id]` categorized filmography.
- [x] **Task 15.5: Homepage & Catalog Clarity Pass (Director/Lead Actor Surfacing + Scroll Reveal)**
  - **Classification**: Enhancement | **Complexity**: M
  - **Backend**: Added `attachKeyCredits()` (`src/services/movie.service.ts`) — a batched two-query lookup (one `DIRECTING` credit, one lead/first `ACTING` credit per movie, via `MovieCreditModel.find({movieId:{$in:ids}})`) that attaches `director`/`leadActor` refs to lean movie docs without an N+1 per card. Wired into `listMoviesPublic` (`/api/movies`, used by the homepage and `/movies` grid fallback) and `queryMovieCatalog` (`/api/movies/catalog`, used by `movie-discovery.tsx` and `TopCollectionsRail`).
  - **Frontend**: Added `director`/`leadActor` to `MovieRecord` (`movie.client.ts`) and surfaced them across: `NowShowingIndex` (list rows + the live poster panel's "Directed by X · Starring Y" line), `UpcomingTimeline` (director in place of industry when known), `TopRatedRanked` (previously showed no title/metadata at all under the poster — now shows title + director), and the `/movies` catalog grid cards (`movie-discovery.tsx`, hover overlay + caption line). Added a reusable `Reveal` component (`src/components/shared/reveal.tsx`, IntersectionObserver-based fade/slide-in, no-ops under `prefers-reduced-motion`) and wrapped every homepage section plus each catalog grid card (staggered) in it for scroll-triggered entrance animation — public/user-facing surfaces only, admin left as-is per the user's instruction.
  - **Verified**: Live API checks against the dev server confirmed `director`/`leadActor` populate correctly on both `/api/movies` and `/api/movies/catalog` for real seeded titles; `tsc --noEmit` and `npx next build --webpack` both clean.
