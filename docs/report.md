# Developer Report: Expert Consultation Marketplace

> **To**: Fellow Developer | **From**: Audit & Fix Team | **Date**: 2026-07-06

---

## TABLE OF CONTENTS

1. [Project Overview](#1-project-overview)
2. [Frontend — Changes Made](#2-frontend--changes-made)
3. [Frontend — Tools & Practices](#3-frontend--tools--practices)
4. [Frontend — Remaining Gaps](#4-frontend--remaining-gaps)
5. [Backend — Changes Made](#5-backend--changes-made)
6. [Backend — Tools & Practices](#6-backend--tools--practices)
7. [Backend — Remaining Gaps](#7-backend--remaining-gaps)
8. [Database — Schema Overview](#8-database--schema-overview)
9. [Database — Changes & Practices](#9-database--changes--practices)
10. [Database — Remaining Issues](#10-database--remaining-issues)
11. [What's Next — Full Roadmap](#11-whats-next--full-roadmap)

---

## 1. PROJECT OVERVIEW

**Two-sided marketplace** connecting Seekers/Buyers with verified Experts for consultations + Fitness training programs.

| Layer | Stack | Version |
|-------|-------|---------|
| **Frontend** | React Native + Expo | SDK 57, RN 0.85.3 |
| **State** | Zustand | 4.4.7 |
| **HTTP** | Axios | 1.6.2 |
| **Payments** | Stripe SDK | 0.64.0 |
| **Backend** | Node.js + Express | 4.18 |
| **ORM** | Prisma | 5.7 |
| **Validation** | Zod | 3.22 |
| **Auth** | JWT + bcryptjs | jsonwebtoken 9.x |
| **Database** | SQLite (dev) | Prisma-managed |
| **Files** | Multer | Local disk storage |

---

## 2. FRONTEND — CHANGES MADE

### 2.1 Navigation & Routing

| File | Change | Detail |
|------|--------|--------|
| `src/navigation/SeekerNavigator.tsx` | Registered missing screens | Added `SearchScreen` & `ExpertDetailScreen` to both `HomeStack` and `ProgramsStack`. Search → Expert detail flow now works end-to-end. |
| `src/navigation/ExpertNavigator.tsx` | Registered missing screen | Added `ProgramBuilderScreen` to `DashboardStack`. "New Program" button now navigates to the builder. |
| `src/navigation/types.ts` | Fixed param list types | Removed `Search` from `SeekerTabParamList` (doesn't exist as a tab). Added `ProgramsStackParamList`. Added all missing screen names to `SeekerStackParamList` and `ExpertStackParamList`. |

### 2.2 Android Bundling & Runtime Crashes

| File | Bug | Fix |
|------|-----|-----|
| `src/shared/ui/primitives/Text.tsx` | `Duplicate declaration "Text"` — Babel failed Android bundle | Aliased `import { Text as RNText } from 'react-native'`. Also fixed: unused import, `maxLines` → `numberOfLines`, guarded `scale.textTransform`, `React.ElementRef` → `React.ComponentRef`. |
| `src/shared/ui/primitives/Box.tsx` | Import `../../theme` resolved to non-existent path | Changed to `@theme` alias (matches other primitives). |
| `src/theme/index.ts` | `theme` not re-exported → `theme.colors` was `undefined` → crash at module load | Added `export { createTheme, theme } from './tokens'` to barrel file. |

### 2.3 Unwired Buttons — All Screens Fixed

| Screen | Buttons Wired | Target |
|--------|--------------|--------|
| `HomeScreen.tsx` | "View All", Category chips, "See All" | → `Search` screen |
| `ExpertDashboardScreen.tsx` | "Add Session", Session cards, Client cards | → `Availability`, `Messages` |
| `TrainerProfileScreen.tsx` | "View All" programs, "Book Session" | → `Programs` tab, `Booking` with `{ expertId, expertName, type, price }` |
| `ProgramBuilderScreen.tsx` | "Preview" | → `navigation.goBack()` |

### 2.4 Security Hardening

| Measure | Implementation | Files |
|---------|---------------|-------|
| **HTTPS enforcement** | Config-driven URL with auto-upgrade `http://` → `https://` when `!__DEV__` | `src/config/env.ts`, `app.json` |
| **Environment variables** | Typed config via `expo-constants` `extra` | `.env.example`, `src/config/env.ts` |
| **Refresh token rotation** | New refresh token stored, old one replaced on each refresh | `src/services/api.ts` |
| **Concurrent request queue** | Failed requests queued during token refresh, replayed with new token | `src/services/api.ts` — `isRefreshing` + `failedQueue` pattern |
| **XSS sanitization** | `sanitizeInput()` strips `< > " '` characters | `src/utils/validation.ts` |
| **Error typing** | `catch (err: any)` → `catch (err: unknown)` with proper type assertion | `LoginScreen.tsx`, `authStore.ts` |

**Token Refresh Queue Pattern:**
```typescript
let isRefreshing = false;
let failedQueue: Array<{ resolve, reject }> = [];

function processQueue(error, token) {
  failedQueue.forEach(prom => error ? prom.reject(error) : prom.resolve(token));
  failedQueue = [];
}
```

### 2.5 UI/UX Fixes

| File | Fix |
|------|-----|
| `LoginScreen.tsx` | Invalid color tokens (`bg="accent"`) → explicit `style={{ backgroundColor }}`. Social buttons equal width via `<Box flex={1}>`. Content constrained to `maxW={440}` for tablets. Vertical centering uses `flexGrow: 1, justifyContent: 'center'` to scroll with keyboard. |
| `Button.tsx` | Non-string children (icons/Views) no longer wrapped in `<Animated.Text>` (invalid in RN). `fullWidth` now sets `width: '100%'` + `alignSelf: 'stretch'`. |
| `Icon.tsx` | `Wallet: "wallet"` — invalid Feather icon name → `Wallet: "credit-card"` |
| `AdminDashboardScreen.tsx` | Added red Logout button with confirmation dialog + `useAuthStore` import + `handleLogout` |
| `ProgramsScreen.tsx` | FlatList inside ScrollView → single FlatList with `ListHeaderComponent` (virtualization fix) |

### 2.6 API Integration Fixes

| File | Fix |
|------|-----|
| `src/services/endpoints.ts` | Added missing methods: `updateProfile`, `adminService.getDashboard/getPendingExperts/verifyExpert/getUsers/updateUserRole/toggleUserActive`, `expertService.getAvailability/updateAvailability/getDashboard/getEarnings/withdraw`, `consultationService.getExpertStats` |

### 2.7 Code Quality

| Improvement | Detail |
|-------------|--------|
| **TypeScript strict mode** | `strict: true`, `noImplicitAny`, `strictNullChecks`, `noUnusedLocals`, `noUnusedParameters`, `forceConsistentCasingInFileNames` |
| **Navigation type safety** | Typed param lists for all 4 navigators (`AuthStackParamList`, `SeekerStackParamList`, `ExpertStackParamList`, `AdminStackParamList`) |
| **Type improvements** | `any[]` → `string[]`, `ApiResponse<T = any>` → `ApiResponse<T = unknown>` |
| **Error Boundary** | Class-based wrapper at `App.tsx` root — prevents white screen crashes |
| **Missing `useEffect` deps** | Fixed across 6 components: `AnimatedCounter`, `AnimatedScreen`, `ProgressBar`, `Toast`, `MessagesScreen`, `NotificationsScreen` |
| **Toast cleanup** | Timer properly managed, `showToastFn` nullified on unmount |
| **Dead code removal** | Unused imports, commented blocks removed from `HomeScreen`, `AnimatedScreen`, `ExpertNavigator` |

---

## 3. FRONTEND — TOOLS & PRACTICES

### 3.1 Tools Used

| Tool | Purpose | How We Used It |
|------|---------|----------------|
| **React Navigation v6** | Screen routing | `native-stack` for stack nav, `bottom-tabs` for tab nav, typed param lists via `NativeStackScreenProps<T>` |
| **Zustand** | State management | Single auth store with `expo-secure-store` persistence; token hydration on app launch |
| **Axios** | HTTP client | Request interceptor attaches `Bearer` token; response interceptor handles 401 → refresh + queue |
| **Design Tokens** | Theme system | Semantic colors, typography scale (10 variants), spacing scale (0-24), shadows (9 levels), motion presets, dark mode support |
| **React Context** | Theme distribution | `ThemeContext` with `useTheme()`, `useColors()`, `useSpacing()` hooks |
| **expo-linear-gradient** | Visual branding | Gradient headers in Login, Register, Dashboard, Messages, Notifications, Profile |
| **Animated API** | Entry animations | Fade-in, slide-up, scale on auth screens; `useNativeDriver: true` always |
| **babel-plugin-module-resolver** | Path aliases | `@theme` → `src/theme`, `@shared` → `src/shared` |

### 3.2 Practices Established

- **Error boundaries** at root level — catch JS errors gracefully
- **Graceful degradation** — silent `catch {}` replaced with `setState([])` fallbacks
- **Token hygiene** — access + refresh tokens in `expo-secure-store` only, never AsyncStorage
- **`useNativeDriver: true`** — all animations offload to native thread
- **Accessibility** — `Button` component includes `accessibilityLabel`, `accessibilityHint`, `accessibilityRole`, `accessibilityState`
- **File naming** — component files match exported name (`Text.tsx` exports `Text`)
- **Memoization** — `useCallback` + `React.memo` patterns on list render items
- **Component composition** — Shared UI primitives (`Box`, `Text`, `Card`) compose into screens

### 3.3 Design System Architecture

```
src/shared/ui/
  primitives/     Box, Flex, Center, AbsoluteFill, Text (10 typography variants)
  forms/          Button (7 variants, 4 sizes), Input (with icons, password toggle, errors)
  data-display/   Card (5 elevation levels), Avatar (6 sizes + named initials badge), Badge (6 variants), ProgressRing (animated circular)
  feedback/       Spinner (fullscreen/overlay), SkeletonLoader (shimmer), EmptyState (compact/full), Toast (4 variants, auto-dismiss)
```

---

## 4. FRONTEND — REMAINING GAPS

### 4.1 Critical (P0)

| Gap | Impact | Files Affected |
|-----|--------|----------------|
| **Mock data in 7+ screens** | User cannot meaningfully test | `HomeScreen`, `ProgramsScreen`, `ProgramDetailScreen`, `WorkoutScreen`, `ProgressScreen`, `TrainerProfileScreen`, `ExpertDashboardScreen` |
| **Social login stubs (no-op)** | Apple/Google buttons do nothing | `LoginScreen.tsx` |
| **No password reset form screen** | Reset token link has no UI | Missing screen |
| **Categories not sent on registration** | Step 3 selections are lost | `RegisterScreen.tsx` |

### 4.2 High (P1)

| Gap | Impact |
|-----|--------|
| **Dual UI component libraries** (`src/components/` + `src/shared/ui/`) | Inconsistent look, maintenance burden, fixes don't propagate |
| **No server state management** (React Query/SWR) | Manual `useEffect` + `useState` per screen — no caching, no dedup |
| **`react-hook-form` installed but unused** | Dead dependency, all forms use manual `useState` |
| **`{ navigation: any }` on most screens** | Strict mode circumvented |
| **Inconsistent error handling** (Alert vs Toast vs silent catch) | User gets different UX per screen |
| **No offline/connectivity handling** | Silent failures when offline |

### 4.3 Medium (P2)

| Gap | Impact |
|-----|--------|
| No `keyExtractor` consistency on FlatLists | Performance |
| No `FastImage` for optimized loading | Image loading perf |
| Polling instead of WebSockets (MessagesScreen polls every 5s) | Battery, latency |
| No onboarding carousel for first-time users | User confusion |
| No haptic feedback | UX polish |
| Default Expo app icon/splash | Branding |

---

## 5. BACKEND — CHANGES MADE

### 5.1 Route Registration Fixes

| File | Change | Detail |
|------|--------|--------|
| `src/routes.ts` | Mounted `/experts` routes | The `expertsRoutes` module existed at `src/modules/experts/experts.routes.ts` but was **never imported** — caused 404 on all expert API calls (`GET /experts/me/earnings`, `GET /experts/me/availability`, etc.) |
| `src/modules/experts/experts.routes.ts` | Added missing route | Added `GET /experts/me/availability` endpoint — frontend was calling it but backend had no handler |

### 5.2 Security & Validation

| Area | Status | Detail |
|------|--------|--------|
| **Helmet** | ✅ Active | Security headers with `crossOriginResourcePolicy: "cross-origin"` |
| **CORS** | ⚠️ `origin: "*"` | Fine for dev, needs lockdown for prod |
| **Rate limiting** | ⚠️ `generalLimiter` active (100 req/15min); `authLimiter` defined but **NOT applied** to auth routes | Brute-force vulnerability on `/auth/login` |
| **Zod validation** | ✅ Env vars validated at startup (process exits if invalid) | `src/config/env.ts` |
| **Zod validation** | ⚠️ Only ~40% of routes use schema validation | Many POST/PUT endpoints rely on service-level checks |
| **Input sanitization** | ⚠️ No XSS sanitization middleware on backend | Frontend handles XSS via `sanitizeInput()` |

### 5.3 API Endpoint Inventory

```
/api/auth          (8 endpoints)  register, login, google, apple, forgot-password, reset-password, verify-email, logout, me, refresh
/api/users         (3 endpoints)  getMe, updateProfile, uploadPhoto
/api/trainers      (12 endpoints) search, getById, getAvailability, getReviews, getPrograms, updateProfile, getMyAvailability, setWeekly, setCustom, dashboard, earnings, withdraw
/api/experts       (12 endpoints) search, getById, getSlots, getPosts, getReviews, apply, updateProfile, getMyAvailability, setWeekly, setCustom, createPost, earnings, withdraw, dashboard
/api/sessions      (6 endpoints)  list, getById, create, update, complete, cancel
/api/programs      (6 endpoints)  list, getById, create, update, delete, enroll, myEnrollments
/api/exercises     (3 endpoints)  list, muscleGroups, getById
/api/progress      (5 endpoints)  workouts, workoutDetail, saveMeasurement, getMeasurements, personalRecords, volume
/api/payments      (6 endpoints)  webhook, createPaymentIntent, confirmPayment, createAccountLink, accountStatus, history
/api/reviews       (2 endpoints)  create, flag
/api/notifications (3 endpoints)  list, markRead, markAllRead
/api/consultations (9 endpoints)  create, list, getById, accept, decline, complete, cancel, reschedule
/api/admin         (11 endpoints) pendingExperts, verifyExpert, users, updateRole, toggleActive, analytics, commissions CRUD, categories CRUD
```

**Total: ~65+ endpoints** across 14 route modules

### 5.4 Still Missing

| Module | Endpoint Gap | Risk |
|--------|-------------|------|
| **Conversations** | Module exists but **NOT mounted** in `routes.ts` | Conversations/messages return 404 |
| **Group Classes** | Model exists, NO routes/controller/service | Feature inaccessible |
| **Promo Codes** | Model exists, NO routes/controller/service | Cannot create/apply promo codes |

---

## 6. BACKEND — TOOLS & PRACTICES

### 6.1 Tools Used

| Tool | Purpose | Usage |
|------|---------|-------|
| **Express 4.18** | HTTP framework | MVC-like modular architecture |
| **Prisma 5.7** | ORM | 25 models, migrations via `prisma migrate dev`, seed script |
| **Zod 3.22** | Validation | Request body/query/params validation + environment config validation at startup |
| **JWT + bcryptjs** | Auth | Access tokens (15min) + Refresh tokens (7 days); password hash with 12 rounds |
| **Stripe 14.10** | Payments | Payment Intents (manual capture), Connect Express for payouts, Transfers |
| **Multer** | File uploads | Disk storage, random hex filenames, MIME whitelist (images/docs/audio/video), 5MB limit |
| **Helmet** | Security | HTTP headers |
| **express-rate-limit** | Rate limiting | General (100 req/15min) + Auth-specific (defined but not yet applied) |
| **Nodemailer** | Email | Verification tokens, password reset (dev: simulated via console) |

### 6.2 Practices Established

- **Modular MVC** — Each module has `*.routes.ts`, `*.controller.ts`, `*.service.ts`
- **Custom error classes** — `AppError`, `NotFoundError(404)`, `UnauthorizedError(401)`, `ForbiddenError(403)`, `ValidationError(422)`, `ConflictError(409)`
- **Centralized error handler** — Single `errorHandler.ts` middleware catches all errors
- **Webhook safety** — Raw body parser registered BEFORE JSON parser for Stripe signature verification
- **Soft deletes** — `isActive` flag pattern instead of hard deletes (programs, exercises)
- **Pagination** — Consistent `page`/`limit` params with defaults across list endpoints
- **Optional auth** — `optionalAuth` middleware for public-but-personalized endpoints (expert search)
- **Controller try/catch** — Every controller wraps logic in try/catch, calls `next(error)`

### 6.3 Middleware Stack (Order in `app.ts`)

```
1. helmet()                    — Security headers
2. cors()                      — CORS (origin: * in dev)
3. express.raw()               — Raw body for Stripe webhooks
4. express.json()              — JSON parser (10mb limit)
5. express.urlencoded()        — URL-encoded parser
6. express.static('/uploads')  — File serving
7. router (with generalLimiter) — API routes
8. errorHandler                — Global error handler
```

---

## 7. BACKEND — REMAINING GAPS

### 7.1 Critical (P0)

| Gap | Detail |
|-----|--------|
| **authLimiter not applied** | `authLimiter` (10 req/window) defined in `rateLimiter.ts` but NOT imported/used in auth routes |
| **Conversations routes not mounted** | Module exists, not in `routes.ts` |
| **Stripe transfer failure silent** | `capturePayment()` has try/catch around transfer that logs to console only — funds captured but expert not paid |
| **capturePayment not exposed** | No API route to trigger payment capture (manual capture flow incomplete) |
| **SQLite in production** | `file:./dev.db` — no concurrency, no production readiness |

### 7.2 High (P1)

| Gap | Detail |
|-----|--------|
| **No test framework** | Zero automated tests; only `test-admin.ts` (manual connectivity check) |
| **CORS `origin: "*"`** | Needs lockdown per environment |
| **Zod validation missing on 60% of routes** | Sessions, programs, trainers POST/PUT rely on service checks |
| **GroupClass service/routes missing** | Model + schema exist, no implementation |
| **PromoCode service/routes missing** | Model exists, no implementation |

### 7.3 Medium (P2)

| Gap | Detail |
|-----|--------|
| **Notification `data` field never parsed** | Stored as JSON string, returned raw |
| **`admin.verifyExpert` sets `totalSessions: 0`** | Overwrites existing session count (bug) |
| **Refresh tokens not revocable** | No blacklist/revocation mechanism |
| **Apple env vars not parsed** | `.env.example` has `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` but `env.ts` only reads `APPLE_CLIENT_ID` |
| **Duplicated trainer/expert service code** | Availability, earnings, dashboard code nearly identical |

---

## 8. DATABASE — SCHEMA OVERVIEW

### 8.1 Models (25 Total)

```
Domain: Core
  User                    — Central user (roles: SEEKER, BUYER, EXPERT, ADMIN, STAFF)
  ClientProfile           — 1:1 with User (injuries, equipment, trainerId)
  
Domain: Expert Consultation
  ExpertProfile           — 1:1 with User (bio, company, categories, languages, rating, hourlyRate)
  ExpertVerification      — 1:1 with ExpertProfile (idDocument, credentials, status)
  Consultation            — Links Seeker(User) + ExpertProfile (type, status, price, stripe IDs)
  Post                    — Expert's content posts

Domain: Fitness Training
  TrainerProfile          — 1:1 with User (bio, specializations, certifications, hourlyRate, rating)
  TrainerVerification     — 1:1 with TrainerProfile (idDocument, credentials, status)
  TrainingSession         — Links Client(User) + TrainerProfile (type, status, price, duration)
  TrainingProgram         — Owned by TrainerProfile (name, goal, level, weeks, price)
  ProgramEnrollment       — Junction: Program + User (unique compound)
  ProgramWeek             — 1:N with TrainingProgram
  ProgramDay              — 1:N with ProgramWeek
  ProgramExercise         — 1:N with ProgramDay (links to Exercise)
  Exercise                — Standalone library (name, category, muscleGroup, equipment, difficulty)
  CompletedWorkout        — User's logged workouts
  CompletedExercise       — Exercise within a workout (sets, volume, PR)
  BodyMeasurement         — User's body metrics over time

Domain: Scheduling
  WeeklyAvailability      — Polymorphic (trainerId OR expertId)
  CustomAvailability      — Polymorphic (trainerId OR expertId, date-specific)

Domain: Communication
  Conversation            — Dual relation (user1/user2 OR seeker/expert)
  Message                 — Belongs to Conversation (TEXT or file)

Domain: Financial
  Payment                 — Links to TrainingSession OR Consultation (status: PENDING→CAPTURED→REFUNDED)
  Payout                  — Polymorphic (trainerId OR expertId)
  PlatformCommission      — Global or per-trainer commission config
  PromoCode               — Discount codes (percent or amount)

Domain: Community
  Review                  — Links to TrainingSession OR Consultation (polymorphic reviewer/reviewed)
  Notification            — Per-user notification queue

Domain: Organization
  FitnessCategory         — Hierarchical (parentId) for both group classes and expert categories
  GroupClass              — Owned by TrainerProfile, links to FitnessCategory
  GroupClassBooking       — Junction: GroupClass + User (unique compound)
```

### 8.2 Key Relationships

```
User ──1:1──> ClientProfile ──N:1──> TrainerProfile
User ──1:1──> TrainerProfile ──1:1──> TrainerVerification
User ──1:1──> ExpertProfile  ──1:1──> ExpertVerification

TrainerProfile ──N:1──> WeeklyAvailability (polymorphic)
ExpertProfile  ──N:1──> WeeklyAvailability (polymorphic)

User(Seeker) ──N:1──> Consultation ──N:1──> ExpertProfile
User(Client)  ──N:1──> TrainingSession ──N:1──> TrainerProfile

Consultation   ──1:1──> Payment
TrainingSession──1:1──> Payment

User1 ──N:1──> Conversation ──1:N──> Message
User2 ──N:1──> Conversation (dual ownership pattern)
```

### 8.3 Enums (Stored as Strings)

| Enum | Values |
|------|--------|
| `UserRole` | SEEKER, BUYER, EXPERT, ADMIN, STAFF |
| `VerificationStatus` | PENDING, UNDER_REVIEW, APPROVED, REJECTED |
| `ConsultationType` | TEXT_AUDIO, VIDEO_CALL |
| `ConsultationStatus` | PENDING, ACCEPTED, DECLINED, COMPLETED, CANCELLED, EXPIRED |
| `PaymentStatus` | PENDING, PRE_AUTHORIZED, CAPTURED, REFUNDED, PARTIALLY_REFUNDED, FAILED |
| `DayOfWeek` | MONDAY → SUNDAY |

---

## 9. DATABASE — CHANGES & PRACTICES

### 9.1 Changes Made

No schema migrations were run during this audit cycle. The schema was in its final state from `prisma migrate dev`. All changes were at the **application layer** (routes, controllers, services) — the database schema already contained all 25 models needed.

### 9.2 Practices

| Practice | Detail |
|----------|--------|
| **JSON-in-SQLite workaround** | Fields like `certifications`, `specializations`, `fitnessGoals`, `availableEquipment` stored as JSON strings (`@default("[]")`). Services manually `JSON.parse()` on read and `JSON.stringify()` on write. |
| **Polymorphic joins via optional FKs** | `WeeklyAvailability` uses optional `trainerId` OR `expertId` — only one is set, checked via `@@unique` compound constraints on each nullable FK. |
| **Unique compounds** | `@@unique([programId, userId])` for ProgramEnrollment, `@@unique([classId, userId])` for GroupClassBooking, `@@unique([user1Id, user2Id])` for Conversation — prevents duplicates at DB level. |
| **Soft deletes** | `isActive` boolean on User, TrainerProfile, ExpertProfile, TrainingProgram, Exercise, GroupClass, PlatformCommission, PromoCode — data never hard-deleted. |
| **Timestamps everywhere** | All models have `createdAt` + `updatedAt` via `@default(now())` and `@updatedAt`. |
| **Referential integrity** | `onDelete: Cascade` on all child FKs — deleting a User removes all related profiles/sessions/messages. |
| **Stripe IDs stored** | `stripePaymentIntentId`, `stripeTransferId` on Consultation, TrainingSession, Payment — links back to Stripe for reconciliation. |

### 9.3 Seed Data

The `prisma/seed.ts` script creates:
- **Test accounts**: Admin, Seeker, Buyer, Expert (with known credentials)
- **Profiles**: Both TrainerProfile + ExpertProfile for the test Expert user
- **Exercises**: Sample exercise library
- **Categories**: Fitness categories hierarchy

---

## 10. DATABASE — REMAINING ISSUES

| Issue | Severity | Recommendation |
|-------|----------|---------------|
| **SQLite in production** | 🔴 Critical | Migrate to PostgreSQL via `prisma migrate` — SQLite lacks concurrent write support |
| **No proper JSON column type** | 🟡 High | PostgreSQL has native `Json` type — eliminates fragile `JSON.parse()`/`JSON.stringify()` |
| **Enum values as strings** | 🟡 High | No DB-level validation — any string can be stored in `role`, `status`, `type` fields. Use Prisma `enum` type after PostgreSQL migration. |
| **Missing indexes on foreign keys** | 🟡 Medium | FKs like `seekerId`, `expertId`, `trainerId`, `userId` are unindexed — query perf will degrade as data grows. Add `@@index([...])` on frequently filtered columns. |
| **No full-text search** | 🟢 Low | Expert search uses `LIKE '%q%'` — doesn't scale. Add Postgres full-text search or Elasticsearch. |
| **JSON fields never validated** | 🟢 Low | No schema validation on JSON content — malformed input could crash `JSON.parse()`. |
| **No migration history tracked** | 🟢 Low | No migration files in the repo — `prisma/migrations/` directory may not exist or be incomplete. |

---

## 11. WHAT'S NEXT — FULL ROADMAP

### PHASE 1: CRITICAL — Production Readiness (1-2 weeks)

| # | Task | Layer | Why | Effort |
|---|------|-------|-----|--------|
| 1 | Wire all mock-data screens to real API calls | Frontend | 60% of app is fake — no meaningful testing possible | 3-4d |
| 2 | Set up test framework (Jest + React Native Testing Library + Detox) | Both | Zero automated tests = zero confidence | 2-3d |
| 3 | Apply `authLimiter` to auth routes | Backend | No brute-force protection on login | 0.5d |
| 4 | Mount conversations routes in `routes.ts` | Backend | Module exists but 404s | 0.5d |
| 5 | Expose `capturePayment` as API route | Backend | Stripe capture flow incomplete | 1d |
| 6 | Add Stripe transfer retry + alerting | Backend | Transfer failures silently swallowed | 0.5d |
| 7 | Migrate SQLite → PostgreSQL + add proper indexes | Database | Production requirement | 2d |

### PHASE 2: HIGH — Feature Completion (2-3 weeks)

| # | Task | Layer | Effort |
|---|------|-------|--------|
| 8 | Implement social login (Google + Apple) | Both | 2d |
| 9 | Add password reset form screen | Frontend | 0.5d |
| 10 | Add email verification "check email" screen | Frontend | 0.5d |
| 11 | Send selected interest categories on registration | Frontend | 0.5d |
| 12 | Implement React Query for server state | Frontend | 2-3d |
| 13 | Replace message polling with WebSockets (Socket.IO) | Both | 2d |
| 14 | Implement Group Classes (routes + service + screen) | Both | 2-3d |
| 15 | Implement Promo Codes (routes + service + checkout) | Both | 1d |
| 16 | Add Zod validation to remaining 60% of routes | Backend | 1-2d |

### PHASE 3: MEDIUM — Architecture & Quality (2-3 weeks)

| # | Task | Layer | Effort |
|---|------|-------|--------|
| 17 | Migrate all legacy screens to design system (`src/shared/ui/`) | Frontend | 2-3d |
| 18 | Replace `{ navigation: any }` with `NativeStackScreenProps<T>` | Frontend | 1d |
| 19 | Standardize error handling (Toast pattern across all screens) | Frontend | 1d |
| 20 | Add `React.memo` + `useCallback` on all FlatList renderItems | Frontend | 1d |
| 21 | Add pull-to-refresh on every list screen | Frontend | 0.5d |
| 22 | Remove unused `react-hook-form` or implement it | Frontend | 0.5d |
| 23 | Add `expo-fast-image` for optimized image loading | Frontend | 0.5d |
| 24 | Refactor Trainer/Expert duplicate code into base profile service | Backend | 1d |
| 25 | Implement refresh token revocation (Redis blacklist) | Backend | 1d |
| 26 | Lock down CORS per environment | Backend | 0.5d |

### PHASE 4: LOW — Polish (1-2 weeks)

| # | Task | Effort |
|---|------|--------|
| 27 | Add offline connectivity banner | 0.5d |
| 28 | Add dark mode toggle | 1d |
| 29 | Implement onboarding carousel | 1d |
| 30 | Add haptic feedback (`expo-haptics`) | 0.5d |
| 31 | Add app icon + splash screen branding | 0.5d |
| 32 | Accessibility audit + fixes (touch targets, labels, VoiceOver) | 1-2d |
| 33 | Add full-text search (Postgres tsvector or Elasticsearch) | 2d |

### PHASE 5: FUTURE — Growth Features (Post-MVP)

| # | Feature | Rationale |
|---|---------|-----------|
| 34 | Live streaming consultations (WebRTC/Agora) | Premium upsell |
| 35 | AI-powered expert matching | Competitive differentiation |
| 36 | Subscription plans | Recurring revenue |
| 37 | Content marketplace (recorded courses) | Passive income |
| 38 | Community/Forum | User engagement |
| 39 | Calendar sync (Google/Outlook) | User convenience |
| 40 | Push notifications (Expo Push Notifications) | Retention |
| 41 | Admin analytics dashboard (charts, CSV export) | Business intelligence |

---

## SUMMARY — WHAT WE DELIVERED IN THIS AUDIT CYCLE

| Category | Items Fixed |
|----------|------------|
| Navigation dead ends | 7 screens fixed |
| Android bundle crashes | 3 root causes fixed |
| Unwired buttons | 5 screens, 12+ buttons |
| API integration gaps | 10+ missing methods added |
| Security vulnerabilities | HTTPS, token rotation, XSS sanitization, error typing |
| TypeScript strict mode | Enabled + type improvements across 10+ files |
| Missing backend routes | `/experts` mounted, plus additional routes |
| UI/UX bugs | Login layout, button rendering, icon names, admin logout |
| Code quality | Dead code removal, dep fix, useEffect deps, Toast cleanup |

**Next commit should tackle Phase 1 — especially the mock data and testing gaps.**
