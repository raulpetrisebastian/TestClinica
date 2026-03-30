## Review: MRW-005 — Layout Components

**Verdict:** PASS
**Tests:** 27 passed, 0 failed, no coverage collected
**Spec compliance:** Aligned

### Acceptance Criteria
- [x] Navbar with clinic logo/name, navigation links (Home, Services, Doctors, Contact) — verified in `src/components/layout/Navbar.tsx` lines 5-9, 19-24
- [x] Navbar shows Login/Register buttons when unauthenticated — verified in `src/components/layout/NavbarClient.tsx` lines 53-62
- [x] Navbar shows user name + role-specific dashboard link + logout when authenticated — verified in `NavbarClient.tsx` lines 11-15 (DASHBOARD_LINKS per role), lines 37-51
- [x] Mobile-responsive hamburger menu — verified in `NavbarClient.tsx` lines 66-72 (toggle button), lines 75-127 (mobile menu panel)
- [x] Footer with clinic name, contact info, copyright — verified in `src/components/layout/Footer.tsx`
- [x] Root layout wraps all pages with Navbar + Footer — verified in `src/app/layout.tsx` lines 23-27
- [x] Providers wrapper for SessionProvider — verified in `src/components/layout/Providers.tsx`
- [x] Clean, professional medical aesthetic (white/blue/neutral palette per spec section 13) — primary color `210 80% 45%` in globals.css, consistent use of `text-primary`, `bg-muted/40`, `bg-background/95`
- [x] All tests pass — 27/27 passed in `src/__tests__/layout.test.ts`

### Issues
None critical or high.

### Recommendations
1. **[low]** File: `src/app/layout.tsx`, Line: 22
   The `<body>` element lacks `flex flex-col min-h-screen` classes. The `<main>` has `flex-1` which only works inside a flex container. Without this, the footer will not stick to the bottom on pages with short content. Suggest adding `min-h-screen flex flex-col` to the body className.

2. **[low]** File: `src/components/layout/Footer.tsx`, Line: 1
   `currentYear` is computed at module level (`const currentYear = new Date().getFullYear()`). In a long-running server process, this value is captured once when the module is first imported and will not update if the server runs across a year boundary. This is negligible for practical purposes but could be moved inside the component function for correctness.

3. **[low]** The test suite (`src/__tests__/layout.test.ts`) validates structure via file-content string matching (reading source files and checking for keywords). While this is pragmatic for a layout task and covers all criteria, it does not exercise rendering behavior. Consider adding React Testing Library tests for NavbarClient in a future iteration to verify interactive behavior (menu toggle, auth state rendering).

### Strengths
- Clean server/client component split following the canonical Next.js App Router pattern (DECISION-18)
- Role-specific dashboard links with proper TypeScript typing via `Record<Role, string>`
- Mobile menu properly closes on navigation (onClick handlers call `setMobileMenuOpen(false)`)
- Consistent use of Tailwind design tokens (no hard-coded colors)
- Providers wrapper is minimal and focused (DECISION-19)
- Desktop nav links are server-rendered for SEO; only interactive parts use client JS
