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
| **Phase 3** | Authentication, RBAC Engine & Super Admin Bootstrap | MVP | Phase 2 | ⏳ Pending |
| **Phase 4** | Master Data Management (Taxonomy Engine) | MVP | Phase 3 | ⏳ Pending |
| **Phase 5** | People & Talent Directory Module | MVP | Phase 4 | ⏳ Pending |
| **Phase 6** | Company Management (Production & Distribution) | MVP | Phase 4 | ⏳ Pending |
| **Phase 7** | Movie Management Studio & Multi-Region Release Engine | MVP | Phase 4, 5, 6 | ⏳ Pending |
| **Phase 8** | Promotional Banner & Carousel Engine | MVP | Phase 7 | ⏳ Pending |
| **Phase 9** | Admin Dashboard Analytics, User Administration & Audit Logs | MVP | Phase 3, 7, 8 | ⏳ Pending |
| **Phase 10**| Public Discovery Homepage & Responsive Hero Showcase | MVP | Phase 7, 8 | ⏳ Pending |
| **Phase 11**| Global Movie Catalog, Search & Region-Aware Facet Filtering | MVP | Phase 4, 7 | ⏳ Pending |
| **Phase 12**| Movie Details Presentation, Media Lightbox & Regional Schedules | MVP | Phase 7 | ⏳ Pending |
| **Phase 13**| Talent & Person Profiles with Categorized Filmography | MVP | Phase 5, 7 | ⏳ Pending |
| **Phase 14**| User Watchlist, Independent Ratings/Reviews & Final QA | MVP | Phase 3, 7, 12 | ⏳ Pending |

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
- **Status**: ⏳ **Pending**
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
- [ ] **Task 3.3: Super Admin CLI Bootstrap Script**
  - **Classification**: MVP | **Complexity**: S
  - **Backend / Database**: Create a standalone Node CLI script `scripts/seed-superadmin.ts` to bootstrap the initial Super Admin:
    - Reads email and password from CLI arguments or environment variables.
    - Creates or updates account to `role: "SUPER_ADMIN"`, `status: "ACTIVE"`.
  - **Testing & Verification**: Run script; verify user created in MongoDB; verify cannot be demoted if it is the only active Super Admin.
  - **Deliverables**: `scripts/seed-superadmin.ts`.
  - **Acceptance Criteria**: Script runs idempotently without corrupting existing database data.
- [ ] **Task 3.4: RBAC Server Action/Route Guards & Next.js 16 Proxy**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement Next.js 16 `src/proxy.ts` for preliminary route-level redirects (e.g. redirecting unauthenticated users from `/admin` to `/login`).
  - **Backend (Critical Security Layer)**: Implement `requireAuth()`, `requireAdmin()`, and `requireSuperAdmin()` in `src/lib/auth/guards.ts`. **Every single protected Server Action and Route Handler directly invokes these guards** to verify session validity, live account `status === "ACTIVE"`, and role permissions against the database.
  - **Testing & Verification**: Verify that bypassing the proxy via direct API curl without a valid cookie is strictly rejected with HTTP 401/403.
  - **Deliverables**: `src/proxy.ts`, `src/lib/auth/guards.ts`.
  - **Acceptance Criteria**: Zero reliance on proxy alone for data security; every administrative handler validates permissions independently.
- [ ] **Task 3.5: Public Auth UI (Login, Register & Password Recovery)**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/login`, `/register`, and `/forgot-password` pages using shadcn `Card`, `Button`, `Input`, `Form`, and `react-hook-form` + Zod resolver.
  - **Frontend**: Include loading spinners on submit buttons, clear error callouts (`Alert`), and redirect handling to intended destination (`returnUrl`).
  - **Frontend**: Comply strictly with `rules.md` (no static colors, standard typography, Light/Dark mode).
  - **Testing & Verification**: Form validation errors trigger inline; successful login redirects smoothly; dark mode colors render with high contrast.
  - **Deliverables**: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/app/(auth)/forgot-password/page.tsx`.
  - **Acceptance Criteria**: Form submit disabled during flight; full keyboard navigability (Tab, Enter).

---

### Phase 4: Master Data Management (Taxonomy Engine)
- **Status**: ⏳ **Pending**
- **Objective**: Build the centralized management engine for reusable global taxonomies with **Countries and Film Industries treated as distinct, linked entities** (e.g., Country: India $\rightarrow$ Industries: Bollywood, Tollywood, Kollywood), plus Genres, Languages, Certifications by Country, and Production Types. Strict reference integrity protects any master data item from deletion if referenced by any collection.
- **Dependencies**: Phase 3.

#### Tasks:
- [ ] **Task 4.1: Master Data Backend Service & Reference Protection**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement `src/services/master-data.service.ts` and routes at `ENDPOINTS.MASTER_DATA.*`:
    - CRUD for Countries (`code`, `name`, `continent`).
    - CRUD for Film Industries (`name`, linked `countryId`, `description`).
    - CRUD for Genres, Languages, Certifications, and Production Types.
    - **Global Reference Integrity Protection**: Prior to deleting or deactivating any master data record, query across all collections (`movies`, `people`, `companies`, `movie_releases`) and block hard deletion if referenced, returning a descriptive error.
  - **Testing & Verification**: Attempt deleting a country referenced by a company or movie release; verify deletion is blocked with HTTP 400 and reference count details.
  - **Deliverables**: `src/services/master-data.service.ts`, `src/app/api/master-data/route.ts`, `src/app/api/master-data/[id]/route.ts`.
  - **Acceptance Criteria**: Admin-only routes; duplicate codes/names rejected with 409 Conflict.
- [ ] **Task 4.2: Master Data Seed Script (Global Curated Datasets)**
  - **Classification**: MVP | **Complexity**: S
  - **Backend / Database**: Create `scripts/seed-master-data.ts` to pre-seed:
    - 40+ Top Film Countries (US, IN, GB, FR, JP, KR, NG, DE, IT, ES, etc.).
    - Distinct Film Industries mapped to Countries (US: Hollywood, Indie; IN: Bollywood, Tollywood, Kollywood, Mollywood, Sandalwood; KR: Chungmuro; NG: Nollywood; JP: Japanese Cinema / Anime).
    - 20+ Global Genres (Action, Drama, Sci-Fi, Film Noir, Thriller, Romance, Horror, etc.).
    - 30+ Common Global Languages (English, Hindi, Telugu, Tamil, Korean, Japanese, French, etc.).
    - Regional Certification Systems (US: MPAA, UK: BBFC, IN: CBFC, JP: EIRIN).
    - Production Types (Theatrical, Direct-to-Digital / OTT, Festival Premiere, Physical Media).
  - **Testing & Verification**: Run script on fresh database; verify idempotent execution (`upsert`).
  - **Deliverables**: `scripts/seed-master-data.ts`.
  - **Acceptance Criteria**: Zero duplicate records created on repeated script runs.
- [ ] **Task 4.3: Master Data Admin Management UI**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/admin/master-data` with tabs for each taxonomy category (`Countries`, `Film Industries`, `Genres`, `Languages`, `Certifications`, `Production Types`).
  - **Frontend**: Provide search filter, active toggle, add modal, edit modal, and confirmation dialog displaying referenced usage before deactivation.
  - **Testing & Verification**: Verify adding an industry under a country displays correctly; verify mobile responsive scrolling on data tables.
  - **Deliverables**: `src/app/(admin)/admin/master-data/page.tsx`, `src/components/admin/master-data-table.tsx`, `src/components/admin/master-data-modal.tsx`.
  - **Acceptance Criteria**: Loading skeletons during fetch; empty state if no records match search query.

---

### Phase 5: People & Talent Directory Module
- **Status**: ⏳ **Pending**
- **Objective**: Build the centralized, reusable talent directory (Actors, Actresses, Directors, Producers, Writers, Music Directors, Cinematographers, Editors, Crew) with duplicate detection, safe image URL rendering (supporting URLs without specific file extensions), and reusable talent selectors.
- **Dependencies**: Phase 4.

#### Tasks:
- [ ] **Task 5.1: Talent Backend Service & CRUD Route Handlers**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement `src/services/person.service.ts` and routes at `ENDPOINTS.PEOPLE.*`:
    - Full-text and prefix search endpoint (`ENDPOINTS.PEOPLE.SEARCH?q=...`) for debounced autocomplete.
    - CRUD handlers with duplicate detection check (warns if person with same name and birth year exists).
    - Image URL validator: Accepts valid HTTPS schemes without requiring static file extensions (`.jpg`/`.png`), safely rendering user-supplied CDN URLs.
  - **Testing & Verification**: Test search endpoint pagination and filtering; test duplicate warning flag; verify deletion blocked if linked to any `movie_credits`.
  - **Deliverables**: `src/services/person.service.ts`, `src/app/api/people/route.ts`, `src/app/api/people/[id]/route.ts`.
  - **Acceptance Criteria**: Deletion blocked if person has active linked credits in movies.
- [ ] **Task 5.2: Talent Admin Management UI & Reusable Talent Picker**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/admin/people` listing page with responsive cards/table, search bar, and profession filter pills.
  - **Frontend**: Build Add/Edit Person modal with form validation (Name, `countryId`, Birth Date, Primary Professions multi-select, Bio textarea, Image URL preview).
  - **Frontend**: Build a reusable `TalentCombobox` component with debounced search and inline "Add New Person" shortcut for use inside movie credit forms.
  - **Testing & Verification**: Test image preview handles broken or query-param URLs with graceful fallback initials avatar; test talent combobox debouncing.
  - **Deliverables**: `src/app/(admin)/admin/people/page.tsx`, `src/components/admin/person-modal.tsx`, `src/components/admin/talent-combobox.tsx`.
  - **Acceptance Criteria**: Fallback shows initials when URL is empty or fails to load.

---

### Phase 6: Company Management (Production & Distribution)
- **Status**: ⏳ **Pending**
- **Objective**: Build a unified Company directory supporting `PRODUCTION`, `DISTRIBUTION`, or `BOTH` company types, manual logo URLs, country affiliations, duplicate detection, and unified `/api/companies` endpoints.
- **Dependencies**: Phase 4.

#### Tasks:
- [ ] **Task 6.1: Company Backend Service & Unified `/api/companies` Endpoints**
  - **Classification**: MVP | **Complexity**: S
  - **Backend**: Implement `src/services/company.service.ts` and routes at `/api/companies`:
    - Update `src/config/endpoints.ts` to map `ENDPOINTS.COMPANIES` to `/api/companies`.
    - Type filter (`PRODUCTION`, `DISTRIBUTION`, `BOTH`).
    - Company search endpoint for autocomplete in movie forms.
    - CRUD handlers with duplicate company name check.
    - Reference integrity check: Block deletion if company is linked to movie production houses or regional distributors.
  - **Testing & Verification**: Verify company cannot be deleted if associated with active movie releases or production credits.
  - **Deliverables**: `src/services/company.service.ts`, `src/app/api/companies/route.ts`, `src/app/api/companies/[id]/route.ts`.
  - **Acceptance Criteria**: Clean error returned on deletion attempt of referenced company.
- [ ] **Task 6.2: Company Admin Management UI & Company Combobox**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/admin/companies` with company type filters, search, and logo thumbnail display.
  - **Frontend**: Build Add/Edit Company modal (Name, Type, `countryId`, Founded Year, Description, Website URL, Logo URL with live preview).
  - **Frontend**: Build reusable `CompanyCombobox` component for selecting production companies and regional distributors in movie builder.
  - **Testing & Verification**: Verify responsive layout; verify broken logo URLs display clean fallback icon.
  - **Deliverables**: `src/app/(admin)/admin/companies/page.tsx`, `src/components/admin/company-modal.tsx`, `src/components/admin/company-combobox.tsx`.
  - **Acceptance Criteria**: Smooth keyboard selection; clean empty state when no companies are found.

---

### Phase 7: Movie Management Studio & Multi-Region Release Engine
- **Status**: ⏳ **Pending**
- **Objective**: Build the central administrative movie studio featuring a multi-tab builder, decoupled publication status (`Draft`, `Published`, `Archived`), global release fallbacks (`primaryReleaseDate`, `globalReleaseStatus`), separate `MovieRelease` records with type-specific statuses, duplicate release prevention, linked `MovieCredit` records, and manual media URL management.
- **Dependencies**: Phase 4, Phase 5, Phase 6.

#### Tasks:
- [ ] **Task 7.1: Movie & Regional Release Backend Services**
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
- [ ] **Task 7.2: Movie Credits Service**
  - **Classification**: MVP | **Complexity**: M
  - **Backend / Database**: Implement `src/services/movie-credit.service.ts`:
    - Manage `MovieCredit` documents (`personId`, `movieId`, `department`, `role`, `characterName`, `billingOrder`).
    - Batch update credits during movie edit.
  - **Testing & Verification**: Test reordering credits; test removing a credit does not delete the underlying `Person`.
  - **Deliverables**: `src/services/movie-credit.service.ts`, `src/app/api/movies/[id]/credits/route.ts`.
  - **Acceptance Criteria**: Credits maintain deterministic order when returned.
- [ ] **Task 7.3: Multi-Tab Movie Builder UI (`/admin/movies/new` & `/admin/movies/[id]/edit`)**
  - **Classification**: MVP | **Complexity**: L
  - **Frontend**: Build a tabbed movie authoring workspace using shadcn `Tabs`, `Card`, `Form`:
    - **Tab 1: Basic Information**: Title, Original Title, Tagline, Short Description, Full Synopsis, Runtime, Country of Origin (`countryId`), Film Industry (`industryId`), Original Language, Available Languages, Genres (multi-select), Production Type, Global Fallback Primary Release Date, Global Release Status.
    - **Tab 2: Cast & Crew Credits**: Dynamic credit rows linking to `TalentCombobox` with role selector, character name input, billing order, and inline "Add Person" trigger.
    - **Tab 3: Production & Distribution**: Associate production companies and regional distributors using `CompanyCombobox`.
    - **Tab 4: Media Assets (Free-Tier)**: Manual URL inputs for Poster (2:3), Landscape Banner (16:9), Gallery Images (array of URLs), YouTube/Vimeo Trailer & Teaser URLs with instant live previews (accepting query-parameterized URLs).
    - **Tab 5: Multi-Country Releases**: Add/edit/remove country-specific release dates with local certifications, release types, type-specific release statuses, distributors, and optional streaming platforms.
    - **Tab 6: Publishing & SEO**: Publication status radio (`Draft`, `Published`, `Archived`), SEO title, SEO description, draft preview button.
  - **Testing & Verification**: Test form state persists across tab switches without data loss; test validation prevents publishing if required fields are missing.
  - **Deliverables**: `src/app/(admin)/admin/movies/new/page.tsx`, `src/app/(admin)/admin/movies/[id]/edit/page.tsx`, `src/components/admin/movie-form/*.tsx`.
  - **Acceptance Criteria**: Visual indicator for unsaved changes; live image previews handle invalid URLs safely.
- [ ] **Task 7.4: Movie Management Table (`/admin/movies`)**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build movie inventory view with thumbnail, title, release year, publication status badge, primary release status badge, and ratings count.
  - **Frontend**: Filters for publication status, release status, and search by title; quick action dropdown for Edit, View, Quick Publish/Unpublish, and Archive/Restore.
  - **Testing & Verification**: Verify archiving removes movie from public views immediately; verify restore restores previous publication state.
  - **Deliverables**: `src/app/(admin)/admin/movies/page.tsx`, `src/components/admin/movie-table.tsx`.
  - **Acceptance Criteria**: Responsive horizontal table with sticky header and pagination controls.

---

### Phase 8: Promotional Banner & Carousel Engine
- **Status**: ⏳ **Pending**
- **Objective**: Build promotional banner management for the public hero section supporting desktop/mobile image URLs, movie linking, custom display ordering, scheduling windows, and active/inactive toggles.
- **Dependencies**: Phase 7.

#### Tasks:
- [ ] **Task 8.1: Banner Backend Service & Route Handlers**
  - **Classification**: MVP | **Complexity**: S
  - **Backend**: Implement `src/services/banner.service.ts` and routes at `ENDPOINTS.BANNERS.*`:
    - Active banners query (`ENDPOINTS.BANNERS.ACTIVE`): Returns active banners within current date window (`startDate <= now <= endDate` or null dates), sorted by `displayOrder: 1`.
    - Admin CRUD and reorder endpoint (`ENDPOINTS.BANNERS.REORDER`).
  - **Testing & Verification**: Test date scheduling: expired banner excluded from active endpoint; inactive banner excluded.
  - **Deliverables**: `src/services/banner.service.ts`, `src/app/api/banners/route.ts`, `src/app/api/banners/active/route.ts`, `src/app/api/banners/reorder/route.ts`.
  - **Acceptance Criteria**: Public active endpoint returns active banners cleanly with Next.js tag revalidation.
- [ ] **Task 8.2: Banner Management Admin UI**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/admin/banners` with banner cards displaying desktop/mobile preview, linked movie title, active status switch, and display order arrows.
  - **Frontend**: Banner modal form for Title, Subtitle, Desktop Image URL, Mobile Image URL, Associated Movie combobox, CTA Text, CTA Link, Display Order, Start Date, End Date.
  - **Testing & Verification**: Verify responsive preview accurately displays desktop vs. mobile aspect ratios.
  - **Deliverables**: `src/app/(admin)/admin/banners/page.tsx`, `src/components/admin/banner-modal.tsx`, `src/components/admin/banner-card.tsx`.
  - **Acceptance Criteria**: Display order reordering updates dynamically with clear visual feedback.

---

### Phase 9: Admin Dashboard Analytics, User Administration & Audit Logs
- **Status**: ⏳ **Pending**
- **Objective**: Build the executive analytics dashboard, user governance module (role assignment, account suspension, session invalidation), and immutable administrative audit log tracking that cannot be deleted or modified by ordinary admins.
- **Dependencies**: Phase 3, Phase 7, Phase 8.

#### Tasks:
- [ ] **Task 9.1: Analytics Dashboard & Statistics Service**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement `src/services/analytics.service.ts` and route at `ENDPOINTS.ADMIN.METRICS`:
    - Total movies count, published count, draft count, archived count.
    - Counts by release status (Now Showing, Upcoming, Released).
    - Total registered users count and active user count.
    - Recent admin activity feed and recent user reviews list.
  - **Frontend**: Build `/admin` dashboard with responsive stat cards (`StatCard`), quick action shortcuts, recent admin actions list, and recently added movies table.
  - **Testing & Verification**: Verify stats update accurately after adding/publishing a movie; test responsiveness on tablet and desktop.
  - **Deliverables**: `src/services/analytics.service.ts`, `src/app/api/admin/metrics/route.ts`, `src/app/(admin)/admin/page.tsx`, `src/components/admin/stat-card.tsx`.
  - **Acceptance Criteria**: Clean loading skeletons for all stat cards; zero hardcoded statistics.
- [ ] **Task 9.2: User Management & RBAC Governance (Super Admin)**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement user management routes at `ENDPOINTS.ADMIN.USERS.*`:
    - List users with search, role filter, status filter, and pagination.
    - Toggle account status (`ACTIVE` vs. `SUSPENDED`).
    - Change user role (`USER` <-> `ADMIN`).
    - Safeguard: Block modifying, demoting, or suspending the last active `SUPER_ADMIN`.
  - **Frontend**: Build `/admin/users` interface with status badges, role badges, and action dropdowns.
  - **Testing & Verification**: Attempt to demote/suspend the last Super Admin (blocked with 400 Bad Request); test suspending a user immediately blocks their subsequent API requests.
  - **Deliverables**: `src/app/(admin)/admin/users/page.tsx`, `src/components/admin/user-table.tsx`.
  - **Acceptance Criteria**: Super Admin exclusive view; user actions require confirmation modal.
- [ ] **Task 9.3: Immutable Administrative Audit Logging**
  - **Classification**: MVP | **Complexity**: S
  - **Backend**: Implement `src/services/audit.service.ts` to log all critical admin actions (publish/archive movie, change user role, suspend account, delete master data, moderate review).
  - **Backend Security**: Audit log schema is append-only. **Ordinary admins cannot edit or delete audit logs** (no update/delete routes exposed).
  - **Frontend**: Add an audit log activity feed view in `/admin/audit-logs` with admin email, action name, target entity, timestamp, and diff details.
  - **Testing & Verification**: Perform an action; verify log entry contains admin ID, action name, target entity ID, and timestamp; verify zero delete endpoints exist.
  - **Deliverables**: `src/services/audit.service.ts`, `src/app/(admin)/admin/audit-logs/page.tsx`.
  - **Acceptance Criteria**: Audit logs are strictly immutable and protected.

---

### Phase 10: Public Discovery Homepage & Responsive Hero Showcase
- **Status**: ⏳ **Pending**
- **Objective**: Build the public-facing homepage featuring an interactive hero banner carousel, curated movie carousels (Trending, Now Showing, Upcoming, Top Rated), genre ribbons, and full responsive shell (top navbar, mobile bottom navigation, footer).
- **Dependencies**: Phase 7, Phase 8.

#### Tasks:
- [ ] **Task 10.1: Responsive Hero Banner Carousel**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `HeroCarousel` component featuring active banners:
    - Auto-sliding with pause-on-hover, navigation arrows, and dot indicators.
    - Responsive picture element rendering desktop banner image on large screens and mobile banner image on small screens.
    - Action buttons: "Explore Movie" (links to `/movies/[slug]`), "Watch Trailer" (opens trailer modal).
  - **Testing & Verification**: Verify swipe gestures on touch devices; test fallback hero if zero active banners exist.
  - **Deliverables**: `src/components/home/hero-carousel.tsx`.
  - **Acceptance Criteria**: Zero layout shift (CLS < 0.1); graceful empty state if no banners are configured.
- [ ] **Task 10.2: Curated Homepage Movie Carousels & Taxonomy Ribbons**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build reusable `MovieCarousel` with horizontal smooth scrolling:
    - "Now Showing" section (based on active `MovieRelease` status or global status fallback).
    - "Upcoming Releases" section.
    - "Top Rated Worldwide" section (sorted by `averageRating: -1, ratingCount: -1`).
    - "Browse by Genre" interactive pills ribbon.
    - "Explore by Film Industry" cards (Hollywood, Bollywood, Tollywood, Nollywood, Asian Cinema, European Cinema).
  - **Testing & Verification**: Verify movie cards display poster image, title, year, certification badge, and rating stars; test keyboard arrow scrolling.
  - **Deliverables**: `src/app/page.tsx`, `src/components/home/movie-carousel.tsx`, `src/components/home/genre-ribbon.tsx`, `src/components/movies/movie-card.tsx`.
  - **Acceptance Criteria**: Poster images render with safe aspect ratio (`aspect-[2/3]`); loading skeleton carousels during initial fetch.
- [ ] **Task 10.3: Global Public Navigation & Mobile Dock**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Implement `Navbar` with brand logo, search trigger, main nav links, `ThemeToggle`, and user profile/auth buttons.
  - **Frontend**: Implement `MobileBottomNav` for quick thumb access on mobile viewports (Home, Discover, Watchlist, Account).
  - **Frontend**: Implement comprehensive footer with industry directory links and platform copyright.
  - **Testing & Verification**: Test responsive breakpoints at 360px, 768px, 1024px, 1440px; verify zero horizontal scrollbar bleed.
  - **Deliverables**: `src/components/shared/navbar.tsx`, `src/components/shared/mobile-nav.tsx`, `src/components/shared/footer.tsx`.
  - **Acceptance Criteria**: Sticky navbar with backdrop blur; active route highlighted with primary accent color.

---

### Phase 11: Global Movie Catalog, Search & Region-Aware Facet Filtering
- **Status**: ⏳ **Pending**
- **Objective**: Build the comprehensive movie catalog browsing page with instant debounced search, multi-facet filtering (Release Status mapped across theatrical and digital types, Genre, Country, Industry, Language, Year, Production Type), regional release awareness, and responsive card grid.
- **Dependencies**: Phase 4, Phase 7.

#### Tasks:
- [ ] **Task 11.1: Catalog Query Backend Service & Facet Aggregation**
  - **Classification**: MVP | **Complexity**: L
  - **Backend**: Implement catalog query handler at `ENDPOINTS.MOVIES.BASE`:
    - Full-text search on `title` and `originalTitle`.
    - **Status Mapping**: Filter by common discovery categories:
      - `now-showing`: matches `THEATRICAL: NOW_SHOWING` or `DIGITAL_STREAMING: STREAMING_NOW`
      - `upcoming`: matches `PLANNED` or `UPCOMING` or `SCHEDULED`
      - `released`: matches `THEATRICAL: ENDED`, `DIGITAL: DELISTED`, `FESTIVAL: CONCLUDED`, `PHYSICAL: AVAILABLE`
    - Territory/Country Filter (`?countryId=...`): Filters movies that have active release records in the specified country; falls back to `globalReleaseStatus` if no country is selected.
    - Facet filtering: `genres`, `countryId`, `industryId`, `originalLanguage`, `yearRange`, `productionType`.
    - Sorting options: `newest`, `oldest`, `rating`, `title_asc`, `title_desc`.
    - Offset pagination with `PaginationMeta`.
  - **Testing & Verification**: Test with representative test datasets; record query performance; verify multi-filter combinations return exact intersections.
  - **Deliverables**: `src/services/catalog.service.ts`, `src/app/api/movies/catalog/route.ts`.
  - **Acceptance Criteria**: Only `PUBLISHED` movies returned; query parameter validation via Zod.
- [ ] **Task 11.2: Catalog Discovery UI & Filter Drawer (`/movies`)**
  - **Classification**: MVP | **Complexity**: L
  - **Frontend**: Build `/movies` catalog discovery interface:
    - Search bar with 300ms debounced URL search parameter updates (shareable filter state).
    - Release status segmented control tabs (`All`, `Now Showing / Streaming`, `Upcoming`, `Released`).
    - Filter sidebar on desktop, collapsible bottom `Sheet` drawer on mobile.
    - Multi-select genre pills, country & film industry dropdowns, language selector, and year dropdown.
    - Sort selector and active filter chips with "Clear All" button.
    - Responsive movie card grid (2 cols mobile, 3 cols tablet, 5-6 cols desktop).
    - Pagination controls and empty state with reset suggestions.
  - **Testing & Verification**: Test sharing URL with query string preserves exact filter state; test responsive layout at 360px.
  - **Deliverables**: `src/app/(public)/movies/page.tsx`, `src/components/movies/movie-filters.tsx`, `src/components/movies/movie-grid.tsx`.
  - **Acceptance Criteria**: Filter changes update URL query without full page reload; responsive grid prevents layout shifts.

---

### Phase 12: Movie Details Presentation, Media Lightbox & Regional Schedules
- **Status**: ⏳ **Pending**
- **Objective**: Build the dynamic movie details page with an immersive backdrop hero, trailer modal lightbox, complete cast and crew credits, multi-country release schedule table, production entities, and related movie suggestions.
- **Dependencies**: Phase 7.

#### Tasks:
- [ ] **Task 12.1: Movie Details Aggregation Service & Route Handler**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement movie details query by slug/id (`ENDPOINTS.MOVIES.BY_SLUG(slug)`):
    - Fetches movie metadata including global fallback release details.
    - Populates associated `movie_credits` with person details (name, photo URL, profession).
    - Populates all associated `movie_releases` with country and distributor details.
    - Populates production companies.
    - Fetches related movies sharing genres or country.
  - **Testing & Verification**: Single consolidated query with `$lookup` or parallel lean queries; verify 404 on unlisted or draft movie for non-admins.
  - **Deliverables**: `src/services/movie-details.service.ts`, `src/app/api/movies/slug/[slug]/route.ts`.
  - **Acceptance Criteria**: Complete structured payload adhering to `ApiResponse<MovieDetails>`.
- [ ] **Task 12.2: Movie Details Page UI (`/movies/[slug]`)**
  - **Classification**: MVP | **Complexity**: L
  - **Frontend**: Build `/movies/[slug]` page:
    - **Hero Section**: Full-bleed backdrop banner with subtle ambient gradient fade, poster thumbnail, title, original title, runtime, release year, genre badges, certification tag, and primary CTA buttons ("Watch Trailer", "Add to Watchlist", "Rate").
    - **Synopsis & Tagline**: Styled text blocks complying with `TYPOGRAPHY` presets.
    - **Media & Trailer Lightbox**: Embedded YouTube/Vimeo player modal for trailers and teasers; photo gallery lightbox for movie stills.
    - **Credits Showcase**: Carousel of cast members with character names linking to `/people/[id]`; highlighted cards for Director, Writers, Producers.
    - **Regional Release & Certification Table**: Detailed breakdown showing theatrical, digital, festival, and physical release dates per country with local age ratings and distributors.
    - **Production & Distribution Companies**: Badges linking to company details.
    - **Similar Movies**: Recommended movie carousel.
  - **Testing & Verification**: Test YouTube embed handles various URL formats (shorts, watch?v=, youtu.be); test SEO dynamic metadata (`generateMetadata()`) generates proper OpenGraph tags.
  - **Deliverables**: `src/app/(public)/movies/[slug]/page.tsx`, `src/components/movies/movie-hero.tsx`, `src/components/movies/trailer-modal.tsx`, `src/components/movies/credits-list.tsx`, `src/components/movies/regional-releases-table.tsx`.
  - **Acceptance Criteria**: Immersive visual presentation; clean fallback when banner or trailer URL is absent.

---

### Phase 13: Talent & Person Profiles with Categorized Filmography
- **Status**: ⏳ **Pending**
- **Objective**: Build the dedicated person profile page displaying biographical details, headshot, social links, and dynamically aggregated filmography grouped chronologically by role.
- **Dependencies**: Phase 5, Phase 7.

#### Tasks:
- [ ] **Task 13.1: Person Profile & Filmography Aggregation Service**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement person profile query (`ENDPOINTS.PEOPLE.BY_ID(id)` and `ENDPOINTS.PEOPLE.CREDITS(id)`):
    - Fetches person record.
    - Queries all `movie_credits` matching person ID where movie is `PUBLISHED`.
    - Groups credits into roles: Acting, Directing, Writing, Producing, Technical Crew.
    - Sorts each role group by movie release date descending.
  - **Testing & Verification**: Verify unpublished or draft movies are strictly excluded from the person's public filmography.
  - **Deliverables**: `src/services/person-details.service.ts`, `src/app/api/people/[id]/route.ts`, `src/app/api/people/[id]/credits/route.ts`.
  - **Acceptance Criteria**: Efficient query execution with index on `movie_credits.personId`.
- [ ] **Task 13.2: Person Profile Page UI (`/people/[id]`)**
  - **Classification**: MVP | **Complexity**: M
  - **Frontend**: Build `/people/[id]` profile page:
    - Headshot image with graceful fallback avatar.
    - Name, aliases, primary professions badges, date of birth / age, place of origin, and social media links.
    - Biography with collapsible read-more toggle for long text.
    - Categorized filmography tabs (`Acting`, `Directing`, `Writing`, `Crew`) displaying movie poster, title, character name, and year.
  - **Testing & Verification**: Test navigation between movie details and person profile maintains smooth back-and-forth history.
  - **Deliverables**: `src/app/(public)/people/[id]/page.tsx`, `src/components/people/person-header.tsx`, `src/components/people/filmography-list.tsx`.
  - **Acceptance Criteria**: Clean layout; high readability in both Light and Dark modes.

---

### Phase 14: User Watchlist, Independent Ratings/Reviews & Final QA
- **Status**: ⏳ **Pending**
- **Objective**: Implement personal user watchlists with status filtering, independent ratings (1-10 stars) with dual-write aggregate consistency and recalculation mechanisms, written review submission, review reporting, and admin moderation, followed by end-to-end integration testing and quality assurance.
- **Dependencies**: Phase 3, Phase 7, Phase 12.

#### Tasks:
- [ ] **Task 14.1: Watchlist Backend Service & User UI**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement watchlist routes at `ENDPOINTS.WATCHLIST.*`:
    - Toggle movie in watchlist (add/remove).
    - Update watchlist item status (`PLAN_TO_WATCH`, `WATCHED`).
    - Query user watchlist with status filter and movie population.
  - **Frontend**: One-click bookmark button on `MovieCard` and Movie Details hero.
  - **Frontend**: Build `/watchlist` page with status tabs, movie grid, and removal triggers.
  - **Testing & Verification**: Test toggling watchlist requires authentication (prompts login if guest); verify duplicate additions prevented by unique compound index.
  - **Deliverables**: `src/services/watchlist.service.ts`, `src/app/api/watchlist/route.ts`, `src/app/api/watchlist/toggle/route.ts`, `src/app/(public)/watchlist/page.tsx`, `src/components/movies/watchlist-button.tsx`.
  - **Acceptance Criteria**: Instant optimistic UI update on toggle with error rollback on failure.
- [ ] **Task 14.2: Independent Ratings Engine & Aggregate Consistency**
  - **Classification**: MVP | **Complexity**: M
  - **Backend (Consistency Architecture)**:
    - Ratings and Movies are separate collections.
    - On Create: insert `Rating` document, increment `ratingSum += score`, `ratingCount += 1`, set `averageRating = ratingSum / ratingCount` on `Movie`.
    - On Update: calculate difference `delta = newScore - oldScore`, update `Rating`, apply `ratingSum += delta`, update `averageRating` on `Movie`.
    - On Delete: remove `Rating`, decrement `ratingSum -= oldScore`, `ratingCount -= 1`, update `averageRating` on `Movie`.
    - **Transactional & Recovery Guarantee**: Use MongoDB multi-document transactions where supported by the replica set. Implement a background recalculation utility `recalculateMovieRating(movieId)` that recomputes aggregates from raw ratings if inconsistencies ever arise.
  - **Frontend**: Interactive 10-star rating selector component with instant rating display on Movie Details.
  - **Testing & Verification**: Concurrent rating submission tests; verify mathematical accuracy of aggregates on create, update, and delete; test recovery utility corrects simulated discrepancies.
  - **Deliverables**: `src/services/rating.service.ts`, `src/app/api/movies/[id]/rating/route.ts`, `src/components/movies/rating-selector.tsx`.
  - **Acceptance Criteria**: Mathematical aggregate integrity maintained across concurrent rating operations.
- [ ] **Task 14.3: Independent Reviews Engine, Reporting & Admin Moderation**
  - **Classification**: MVP | **Complexity**: M
  - **Backend**: Implement review service at `ENDPOINTS.REVIEWS.*`:
    - Allows written review submission independently of whether a numerical rating exists.
    - User can edit or delete their own review.
    - Community review reporting endpoint (`POST /api/reviews/[id]/report`).
    - Admin moderation endpoint (`PATCH /api/reviews/[id]/moderate`): Allows approving, hiding (`FLAGGED`), or removing inappropriate reviews.
  - **Frontend**: Review submission form on Movie Details page (title, review text, spoiler checkbox).
  - **Frontend**: Paginated reviews list with author avatar, submission date, and report flag button.
  - **Frontend**: Admin moderation tab in `/admin/reviews` to view reported reviews and take action.
  - **Testing & Verification**: Test non-author cannot edit or delete another user's review; test review reporting triggers admin review queue; test admin moderation actions take immediate effect.
  - **Deliverables**: `src/services/review.service.ts`, `src/app/api/reviews/route.ts`, `src/app/api/reviews/[id]/route.ts`, `src/components/movies/review-list.tsx`, `src/components/movies/review-form.tsx`, `src/app/(admin)/admin/reviews/page.tsx`.
  - **Acceptance Criteria**: Rich text sanitized to prevent XSS; review list paginated.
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
    - [ ] Production build verification (`npx next build --webpack`) passes cleanly with zero warnings.
  - **Deliverables**: Complete production-ready CineTrack V1 platform.
  - **Acceptance Criteria**: All automated tests pass; zero console errors or hydration warnings.
