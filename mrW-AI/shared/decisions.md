# Architecture Decisions

## AD-001: Single users table with role enum
Doctors authenticate via the same `users` table with `role: DOCTOR`. The `doctors` table stores profile/clinical data and links via optional `user_id`.

## AD-002: Computed slot generation
Availability is calculated on-the-fly from `DoctorSchedules` minus confirmed appointments. No pre-generated slots table.

## AD-003: Double-booking prevention
Unique DB constraint on `(doctor_id, start_datetime)` + Prisma transaction re-check at creation time.

## AD-004: Soft delete for users
`deleted_at` nullable timestamp. Appointments use Prisma `onDelete` cascade rules.

## AD-005: Email abstraction layer
`lib/email/` with `sendEmail()`. Dev mode logs to console, prod sends via configured transport.

## AD-006: Next.js 14 + Prisma 5
Using Next.js 14.2.x (stable App Router) with Prisma 5.22.x (`prisma-client-js` generator). Prisma v7 was initially installed but downgraded because v7 requires adapter-based configuration incompatible with the standard `@prisma/client` import pattern. Prisma 5 uses `url = env("DATABASE_URL")` in schema.prisma and standard `@prisma/client` imports.

## AD-010: Decimal type for consultation_price
Using `Decimal @db.Decimal(10, 2)` for monetary values to avoid floating-point precision issues.

## AD-011: DoctorSchedule unique per weekday
`@@unique([doctor_id, weekday])` — one schedule entry per doctor per weekday. Multiple shifts on the same day would require a different modeling approach (future enhancement).

## AD-012: Table name mapping via @@map
All models use `@@map("snake_case_plural")` for PostgreSQL table names (e.g., `User` → `users`, `DoctorSchedule` → `doctor_schedules`).

## AD-007: Inter font for medical aesthetic
Using Google Inter font instead of Geist local fonts. Inter is clean, professional, and widely used in medical/healthcare UIs.

## AD-008: Blue-toned primary color
Primary color set to `210 80% 45%` (medical blue) matching spec §13's "white / blue / soft neutral palette".

## AD-009: Node.js via fnm
Node.js 20 LTS installed via fnm (Fast Node Manager) at `~/.local/bin/fnm`.

## AD-013: NextAuth v4 with JWT strategy
Using `next-auth@4` (stable) with JWT session strategy. Credentials provider authenticates against the `users` table. JWT callback embeds `id` and `role`; session callback exposes them to the client. This avoids a session database table.

## AD-014: Auth config separated from route handler
Auth options live in `src/lib/auth/config.ts` so they can be imported by both the route handler (`/api/auth/[...nextauth]/route.ts`) and server-side helpers (`getServerAuthSession`). This avoids circular imports.

## AD-015: Soft-deleted users blocked at auth layer
The `authorize` function checks `deleted_at !== null` before validating the password. This ensures soft-deleted users cannot log in even with valid credentials.

## AD-016: Dual-layer RBAC (middleware + server-side)
Edge middleware (`src/middleware.ts`) checks JWT token role for `/patient/*`, `/doctor/*`, `/admin/*` routes (fast, no DB call). API route handlers use `requireRole()` from `src/lib/rbac/` which calls `getServerAuthSession()` for server-side verification. Defense in depth.

## AD-017: Duplicated role mapping in middleware
The route→role map is duplicated between `src/middleware.ts` (edge runtime) and `src/lib/rbac/index.ts` (Node runtime) because edge middleware cannot import Node-only code (Prisma, etc). Both maps are small and unlikely to diverge.

### DECISION-18: Navbar split into server + client components
**Date:** 2026-03-18
**Task:** MRW-005
**Context:** Navbar needs both server-side auth session access (getServerAuthSession) and client-side interactivity (hamburger menu toggle, signOut). Next.js Server Components cannot use useState or event handlers.
**Decision:** Split into `Navbar.tsx` (async Server Component, fetches session, renders static nav links) and `NavbarClient.tsx` (Client Component, receives session as prop, handles mobile menu and auth buttons).
**Rationale:** Static nav links are server-rendered for performance and SEO. Only the interactive/auth-dynamic portion uses client JS. This is the canonical Next.js App Router pattern.
**Consequences:** NavbarClient receives `session` and `navLinks` as serializable props from the server component.

### DECISION-20: Custom validateRegister instead of zod for registration validation
**Date:** 2026-03-18
**Task:** MRW-006
**Context:** No zod dependency exists in the project. Need server-side and client-side compatible validation for registration inputs.
**Decision:** Implemented `validateRegister()` as a plain TypeScript function in `src/lib/validators/register.ts`. Also exported a `registerSchema` adapter with a `safeParse` interface for zod compatibility if zod is added later.
**Rationale:** Keeps zero new dependencies. The validator is pure TS, testable in Jest without any runtime, and matches existing project patterns (no zod in package.json).
**Consequences:** If zod is added in a future task, `validateRegister` should be replaced with a proper zod schema. The `registerSchema.safeParse` adapter can be dropped.

### DECISION-19: Providers wrapper for SessionProvider
**Date:** 2026-03-18
**Task:** MRW-005
**Context:** The root layout is a Server Component, but `next-auth/react`'s SessionProvider must be a Client Component. The root layout needs to wrap children with SessionProvider so client components (e.g., NavbarClient) can call useSession if needed in the future.
**Decision:** Created `src/components/layout/Providers.tsx` as a thin Client Component wrapper around SessionProvider, imported into the root layout.
**Rationale:** Standard Next.js App Router pattern for third-party context providers that require the client boundary.
**Consequences:** All client components within the layout tree have access to the NextAuth session context.

### DECISION-21: Home page placed in (public) route group, not root app/page.tsx
**Date:** 2026-03-19
**Task:** MRW-007
**Context:** The test suite expected the home page at `src/app/(public)/page.tsx`. The existing `src/app/page.tsx` was a placeholder stub. Next.js route groups (directories prefixed with parentheses) do not affect the URL path, so `(public)/page.tsx` still serves the `/` root URL while allowing logical grouping of public-facing pages.
**Decision:** Created `src/app/(public)/page.tsx` as the real home page. Left `src/app/page.tsx` in place (it is the original placeholder and is not referenced by any test).
**Rationale:** Tests encode the file location contract. The `(public)` route group signals architectural intent — these pages require no authentication — consistent with the middleware RBAC that protects `/patient/*`, `/doctor/*`, `/admin/*`.
**Consequences:** Future public pages (services, doctors, contact) should also live under `src/app/(public)/` for consistency. The stub `src/app/page.tsx` can be removed or updated by a future cleanup task.

### DECISION-22: Price range derived from doctors.consultation_price, not a Specialization field
**Date:** 2026-03-19
**Task:** MRW-008
**Context:** The acceptance criteria require "price range" on each specialization card. The `Specialization` model has no price field. The `Doctor` model has `consultation_price: Decimal`. The services page fetches specializations with their associated active doctors included.
**Decision:** Price range is computed at render time as `min(consultation_price) – max(consultation_price)` across active doctors for each specialization. Falls back to "Contact for pricing" when no active doctors exist for a specialization.
**Rationale:** No schema change needed; price data already exists on Doctor. This reflects reality: different doctors within the same specialization can charge different rates. If min === max, a single price is displayed (not a range).
**Consequences:** Price range is always current with doctor data. If the clinic needs a canonical specialization-level price in the future, a price_range field on Specialization should be added to the schema.

### DECISION-23: Doctors page specialization filter via URL searchParams (server-side)
**Date:** 2026-03-19
**Task:** MRW-009
**Context:** The task required "filter by specialization". A client-side filter (useState) would require a Client Component, losing server-rendering benefits. The filter buttons/links are already rendered server-side from the specializations list.
**Decision:** Implemented filter as URL query param (`?specialization_id=<id>`). The page is an async Server Component that reads `searchParams.specialization_id` and passes it as a `where` clause to `prisma.doctor.findMany`. Filter buttons are rendered as `<Link>` elements pointing to the same page with the query param.
**Rationale:** Keeps the page a pure async Server Component with no JS overhead on the client. Filtering is bookmarkable/shareable via URL. Consistent with Next.js App Router data-fetching patterns. No additional API route needed.
**Consequences:** The filter re-renders the full page on selection (full navigation). If instant filtering without page reload is required in future, a Client Component with `useRouter` or React Server Actions can replace the Link-based approach.

### DECISION-24: Reviews page is DB-driven standalone page; home page keeps static testimonials
**Date:** 2026-03-19
**Task:** MRW-011
**Context:** MRW-011 requires fetching published reviews (`is_published = true`) from the DB and displaying them. The home page (MRW-007) already has a static testimonials section using hardcoded data and the `ReviewCard` component. The task allows "optionally as standalone /reviews page".
**Decision:** Created a standalone `/reviews` page at `src/app/(public)/reviews/page.tsx` that fetches from the DB. The home page static testimonials section was left untouched (it is a marketing showcase, not the DB-driven reviews feature).
**Rationale:** Separation of concerns: the home page static section serves as a curated marketing display; the `/reviews` page is the live, DB-driven feed of published patient reviews. Modifying the home page is out of scope for MRW-011 and risks breaking MRW-007 tests.
**Consequences:** The `/reviews` page is the canonical location for DB-driven reviews. If the home page should also pull from DB in a future task, the static reviews array in `src/app/(public)/page.tsx` should be replaced with a Prisma query (requires converting it to an async Server Component).

### DECISION-27: Account deletion uses soft-delete + appointment cancellation in two separate Prisma calls
**Date:** 2026-03-19
**Task:** MRW-020
**Context:** Deleting an account requires two operations: cancel future appointments and set deleted_at on the user. These could be done in a single Prisma transaction.
**Decision:** Two sequential Prisma calls (no transaction) were used: `appointment.updateMany` then `user.update`. The appointment soft-cancel is idempotent, and if the user.update fails, the worst case is appointments are cancelled but account is not soft-deleted — a recoverable state. The reverse (account deleted, appointments not cancelled) would leave orphaned data.
**Rationale:** Keeps implementation minimal. A transaction would be more correct but adds complexity; the current order (cancel appointments first) ensures the safer failure mode. Can be wrapped in `prisma.$transaction` in a future hardening task.
**Consequences:** Under extreme failure (DB error between the two calls), appointments may be cancelled but the user record not soft-deleted. The user can still log in and rebook. Future task should wrap in a transaction.

### DECISION-28: Admin user delete uses prisma.$transaction for atomic soft-delete + appointment cancellation
**Date:** 2026-03-19
**Task:** MRW-023
**Context:** Deleting a user requires two DB writes: cancel future CONFIRMED appointments and set deleted_at. DECISION-27 (MRW-020) used two sequential calls without a transaction, noting it as a future improvement. For the admin delete path, atomicity is more critical because an admin action affects arbitrary users.
**Decision:** Used `prisma.$transaction([...])` to wrap both `appointment.updateMany` and `user.update` in a single atomic operation. Both writes succeed or both roll back.
**Rationale:** Prevents the split-brain state (appointments cancelled, user not deleted or vice versa). The two-call anti-pattern from DECISION-27 was flagged for hardening; this task is the right place to do it correctly.
**Consequences:** If a future task needs similar two-step deletes, this pattern (prisma.$transaction with array of operations) should be the standard approach.

### DECISION-29: Appointment creation uses sentinel error code to signal slot-taken inside $transaction
**Date:** 2026-03-19
**Task:** MRW-015
**Context:** Inside `prisma.$transaction`, when the re-check finds the slot is already booked, we need to abort the transaction and return a 409 to the client. Prisma transactions roll back on any thrown error, but there is no built-in "abort without error" mechanism.
**Decision:** Throw a plain `Error` with `code = "SLOT_TAKEN"` inside the transaction callback. The outer `catch` block distinguishes this sentinel (`code === "SLOT_TAKEN"`) from a Prisma unique-constraint error (`code === "P2002"`) and maps both to 409. All other errors are re-thrown.
**Rationale:** Keeps the transaction callback pure — it does not touch `NextResponse`. The sentinel pattern is simple, zero-dependency, and clearly signals intent in the catch block. The `P2002` branch handles race conditions where the unique constraint fires before the `findFirst` re-check returns.
**Consequences:** Two separate 409 paths exist (sentinel + P2002). Both must be maintained if the transaction logic changes. Future tasks that extend appointment creation should preserve both catch branches.

### DECISION-26: Availability API does a separate doctor existence check before calling getAvailableSlots
**Date:** 2026-03-19
**Task:** MRW-013
**Context:** `getAvailableSlots` returns `[]` for both "doctor not found" and "no schedule for that day". The API must return 404 for the former and 200 `{ slots: [] }` for the latter — these two cases are indistinguishable from the engine's return value alone.
**Decision:** The route calls `prisma.doctor.findUnique` first to check existence, returning 404 if null. Only then calls `getAvailableSlots`. This adds one extra DB round-trip but keeps the engine's pure interface unchanged.
**Rationale:** Changing `getAvailableSlots` to throw or return a discriminated union would break MRW-012's existing callers and tests. The extra query is a single indexed primary-key lookup (O(1)).
**Consequences:** The route issues two DB queries per request on the happy path. If performance becomes a concern, `getAvailableSlots` could be refactored to return a discriminated result type, but that is out of scope for MVP.

### DECISION-30: Admin appointments page uses Server + Client component split for interactive table
**Date:** 2026-03-19
**Task:** MRW-025
**Context:** The admin appointments page needs server-side data fetching (Prisma queries for appointments and doctors) AND client-side interactivity (delete confirmation dialog via window.confirm, PATCH status update via fetch, router.refresh after mutations). A single file cannot be both.
**Decision:** `page.tsx` is an async Server Component that fetches all data and serialises appointments to plain objects (ISO date strings). `AppointmentsClient.tsx` is a Client Component (`"use client"`) that receives serialised data as props and handles delete/status-update interactions.
**Rationale:** Follows the established DECISION-18 (Navbar) and DECISION-25 (ContactForm) Server/Client split pattern. Server component handles auth guard, data fetching, filter URL params. Client component handles only interactive mutations. Serialisation to plain objects is required — Prisma `Date` objects are not serialisable across the server/client boundary.
**Consequences:** After a mutation, `router.refresh()` triggers a server re-render that re-fetches fresh data without a full page navigation. Future tasks that need more complex optimistic UI should consider React Server Actions instead of fetch + refresh.

### DECISION-31: Admin doctor pages use pure Client Components for create/edit forms
**Date:** 2026-03-19
**Task:** MRW-024
**Context:** The new/edit doctor pages need interactive forms (useState for all fields, validation error display, submit state, success navigation). They do not need server-side data fetching at render time — the edit page fetches doctor data via `useEffect` after mount using the API route GET handler.
**Decision:** Both `new/page.tsx` and `[id]/edit/page.tsx` are pure `"use client"` components. The list page (`page.tsx`) is a Server Component that fetches all doctors via Prisma. No Server/Client split was needed because the form pages have no static server-rendered content worth separating.
**Rationale:** For pure input forms, a full Client Component is simpler and matches the established pattern from `src/app/patient/account/page.tsx` (MRW-017). The extra complexity of a Server/Client split (DECISION-30) is only warranted when there is significant server-rendered content alongside interactive mutations.
**Consequences:** The edit page makes an extra fetch on mount to load current doctor data. If SSR of the pre-populated form is needed for SEO or performance, the page can be converted to a Server Component that passes initial data as props to a Client Component form widget.

### DECISION-32: Booking page is a single "use client" component at (public)/booking
**Date:** 2026-03-19
**Task:** MRW-014
**Context:** The booking wizard is purely interactive (multi-step, useState for doctor/date/slot/submit). It requires auth but lives in the (public) route group because the middleware only guards /patient/*, /doctor/*, /admin/*. No server-rendered static content justifies a Server/Client split.
**Decision:** `src/app/(public)/booking/page.tsx` is a single `"use client"` component. Auth is enforced client-side via `useSession` + `useRouter().push("/login")`. A pre-selected doctor is read from `?doctor_id=` via `useSearchParams`. Doctor list is fetched from `/api/doctors` (a new public endpoint needed — noted for future task). Slot availability is fetched from `/api/availability`. Appointment creation posts to `/api/appointments`.
**Rationale:** Follows DECISION-31 pattern (pure Client Component for fully interactive forms). No server-side data is needed at render time — all data is fetched client-side on demand. This avoids an unnecessary Server/Client split for a page with no static server-rendered sections.
**Consequences:** Auth redirect happens client-side (brief flash before redirect). If SSR of the booking form is required in future, the page can be split: Server Component wraps a Client Component wizard, passing initial session state as props. Also: the page calls `/api/doctors` which does not yet exist as a dedicated endpoint — the page will fail gracefully (empty doctor list) until that endpoint is implemented.

### DECISION-33: Email module uses dynamic require for nodemailer in production path
**Date:** 2026-03-19
**Task:** MRW-016
**Context:** Nodemailer is not in package.json. The dev/test path only uses console.log — nodemailer is never exercised in tests. Adding it as a hard dependency would require installation before any tests pass.
**Decision:** `sendEmail` uses `require("nodemailer")` inside the `NODE_ENV === "production"` branch only (dynamic require, not a top-level import). Tests and dev mode never hit this branch. Nodemailer is an optional runtime dependency that must be installed before production deployment.
**Rationale:** Zero-dependency test environment. Matches the "dev = console log" constraint. The dynamic require pattern is idiomatic for optional production transports.
**Consequences:** A future task should add nodemailer to package.json and configure the SMTP transport properly. Production deployment without nodemailer installed will throw on email send.

### DECISION-34: sendBookingConfirmation call uses a dedicated try/catch in the route
**Date:** 2026-03-19
**Task:** MRW-016
**Context:** Acceptance criteria require graceful failure: booking must succeed even if email fails.
**Decision:** After the transaction resolves, email is sent in its own `try { await sendBookingConfirmation(...) } catch (emailErr) { console.error(...) }` block. The 201 response follows after this block.
**Rationale:** Explicit try/catch clearly expresses the graceful-failure intent. The catch logs the error without re-throwing, so the 201 response is always returned for a successfully created appointment.
**Consequences:** Email failures appear in server logs as `[Appointments] Failed to send booking confirmation email` but never affect the HTTP response. Monitoring should watch for this log pattern.

### DECISION-35: Doctor dashboard uses Server + Client component split; PATCH route limits transitions to COMPLETED/NO_SHOW
**Date:** 2026-03-19
**Task:** MRW-021
**Context:** The doctor dashboard needs server-side data fetching (Prisma, auth guard, doctor lookup) AND client-side interactivity (PATCH status update buttons, router.refresh() after mutation). The task specifies CONFIRMED → COMPLETED or NO_SHOW as the only allowed doctor transitions.
**Decision:** `page.tsx` is an async Server Component that resolves the doctor record, fetches today's appointments (filtered by `doctor_id`) and the upcoming count, then serialises Date objects to ISO strings before passing them as props to `DoctorDashboardClient.tsx`. The Client Component handles button clicks, fetch to PATCH route, and router.refresh(). The PATCH `/api/doctor/appointments/[id]` route accepts only `COMPLETED` and `NO_SHOW`, rejects all others with 400, and verifies `existing.doctor_id === doctor.id` before updating.
**Rationale:** Follows DECISION-30 (admin appointments Server/Client split). Limiting allowed statuses to `COMPLETED` and `NO_SHOW` encodes the business rule that doctors cannot cancel or re-confirm appointments. Ownership check inside the PATCH route (server-side) prevents a doctor from patching another doctor's appointment even if they know the id.
**Consequences:** If future tasks add cancel capability for doctors, the allowed statuses array in the PATCH route must be extended. The GET route always scopes to the session's doctor record — no cross-doctor queries possible from this endpoint.

### DECISION-36: Schedule API uses upsert on POST; PATCH/DELETE require explicit schedule id
**Date:** 2026-03-19
**Task:** MRW-024 retry
**Context:** DoctorSchedule has @@unique([doctor_id, weekday]) (AD-011). A POST could be a create or overwrite; a PATCH should target an existing entry for partial updates (e.g. toggling is_active).
**Decision:** POST uses `prisma.doctorSchedule.upsert` with the `doctor_id_weekday` compound key. PATCH and DELETE take an explicit `id` in the request body for targeted updates.
**Rationale:** Upsert on POST makes the UI simple — just submit the full entry for a weekday, no need to check if it exists first. PATCH/DELETE with explicit id ensures precise targeting and is consistent with the pattern used in other admin routes.
**Consequences:** POST always overwrites any existing entry for the same weekday. Future multi-shift support would require removing the unique constraint and changing to a create-only POST.

### DECISION-37: Cancel endpoint uses allowlist approach for cancellable statuses
**Date:** 2026-03-19
**Task:** MRW-019
**Context:** The cancel endpoint needs to reject appointments that are already in a terminal state. Two implementation approaches: (a) denylist — reject if status is CANCELLED or COMPLETED; (b) allowlist — reject if status is not in [CONFIRMED, PENDING]. The schema uses AppointmentStatus enum with CONFIRMED, CANCELLED, COMPLETED, NO_SHOW. The task spec mentions CONFIRMED/PENDING as cancellable.
**Decision:** Used an allowlist `["CONFIRMED", "PENDING"]` to guard the cancellation. Returns 422 Unprocessable Entity if the appointment status is not in that list.
**Rationale:** The allowlist approach is more future-proof: if a new status is added to the enum (e.g., IN_PROGRESS), it would be automatically non-cancellable without requiring a denylist update. The 422 status code signals semantic/business rule rejection (not a missing resource or auth failure).
**Consequences:** PENDING is included in the allowlist even though the current Prisma schema does not define it as an AppointmentStatus variant — this is a forward-compatibility inclusion in case it is added later. The TypeScript cast `as (typeof cancellableStatuses)[number]` is required to satisfy strict type checking.

### DECISION-38: CancelAppointmentButton extracted as a dedicated Client Component
**Date:** 2026-03-19
**Task:** MRW-019
**Context:** The patient appointments page is an async Server Component. The cancel action requires a client-side fetch to PATCH /api/patient/appointments/[id]/cancel plus a confirmation dialog. This interactivity cannot live in a Server Component.
**Decision:** Created `src/components/patient/CancelAppointmentButton.tsx` as a pure `"use client"` component. It renders a button that shows window.confirm, then calls fetch to the cancel endpoint. On success, calls router.refresh() to trigger server re-render. On failure, shows an inline error message.
**Rationale:** Follows the established Server/Client split pattern (DECISION-18, DECISION-30). The appointments page stays a Server Component (no "use client" directive) for performance. Only the interactive cancel button ships client JS. router.refresh() re-fetches server data without a full page navigation.
**Consequences:** The confirmation dialog uses window.confirm (browser native) rather than a custom modal. This is minimal and functional for MVP. A future task could replace it with a shadcn/ui Dialog for a polished UX.

### DECISION-25: Contact form extracted to a Client Component (ContactForm.tsx)
**Date:** 2026-03-19
**Task:** MRW-010
**Context:** The contact page needs both server-side data fetching (ClinicSettings from DB) and a client-side interactive form (useState for field values, validation errors, submission status). A single file cannot be both a Server Component and a Client Component.
**Decision:** `src/app/(public)/contact/page.tsx` is an async Server Component that fetches ClinicSettings and renders static contact info. The interactive form is extracted to `src/components/contact/ContactForm.tsx`, a Client Component with `"use client"`. The page imports and embeds ContactForm.
**Rationale:** Follows the same Server/Client split pattern established in DECISION-18 (Navbar split). Static content is server-rendered for performance; only the form widget ships client JS. Consistent with Next.js App Router best practices.
**Consequences:** ContactForm handles its own fetch to `/api/contact`. The API route logs to console in dev (no email transport wired yet); a future task can integrate Nodemailer/Resend via the `lib/email/` abstraction (AD-005).

### DECISION-39: Standalone toast system (no Radix dependency)
**Date:** 2026-03-30
**Task:** MRW-027
**Context:** shadcn/ui's canonical toast uses `@radix-ui/react-toast` which is not in package.json. Installing it would add a new dependency.
**Decision:** Implemented a standalone toast system in `src/components/ui/toast.tsx` + `use-toast.ts` + `toaster.tsx` that mirrors shadcn/ui's API surface (variants, useToast hook, toast() function, Toaster component) but without the Radix dependency. Uses a singleton listener pattern for global toast dispatch.
**Rationale:** Zero new dependencies. The API is compatible with shadcn/ui's toast API so if `@radix-ui/react-toast` is added later, the implementation can be swapped with minimal caller changes. The destructive variant is present so error toasts work correctly.
**Consequences:** The toast animations rely on Tailwind's `animate-in`/`animate-out` classes from `tailwindcss-animate` (already in package.json). The singleton listener pattern means toasts are shared across all mounted Toaster instances — only one Toaster should be rendered in the layout tree.

### DECISION-40: validators/booking.ts and validators/login.ts added for MRW-027
**Date:** 2026-03-30
**Task:** MRW-027
**Context:** The booking flow and login form lacked reusable validators in `src/lib/validators/`. The existing register, profile, and doctor validators followed a clear pattern (plain TS, no zod, `validateXxx()` function returning `{ success, errors }`).
**Decision:** Added `validateBooking()` in `booking.ts` and `validateLogin()` in `login.ts` following the exact same pattern as DECISION-20. Both validate required fields and return patient-friendly error messages.
**Rationale:** Consistent with the established validator pattern. Keeps validation logic separate from UI components. Both validators are pure TS functions — no framework dependencies, fully testable in Jest without a runtime.
**Consequences:** The booking page currently does its own inline validation logic. A future refactor task could replace that inline logic with `validateBooking()`. The login validator is available for a future enhancement of the login form to show per-field errors.

### DECISION-41: requireRole return type requires non-null assertion at call sites
**Date:** 2026-03-30
**Task:** MRW-029
**Context:** `requireRole()` returns `Promise<Session | null | NextResponse>`. After an `instanceof NextResponse` guard, TypeScript still types the value as `Session | null` because the return type declaration includes `null` via `Awaited<ReturnType<typeof getServerAuthSession>>`. This causes "possibly null" type errors in strict mode.
**Decision:** Added non-null assertion (`result!`) immediately after the `instanceof NextResponse` guard at each API call site. The assertion is safe because `requireRole` only returns `null` (the session) if `getServerAuthSession()` returns `null`, in which case it always returns a `NextResponse` 401 — not `null` directly.
**Rationale:** The non-null assertion is semantically correct given the implementation. The alternative would be to change `requireRole`'s return type to `Session | NextResponse` (removing `null`), but that would require touching the RBAC module which has its own tests. The minimal fix at call sites is lower risk.
**Consequences:** All future API routes using `requireRole` should use `const session = result!` after the guard. If `requireRole` is refactored to return a non-nullable session type, the `!` assertions can be removed.
