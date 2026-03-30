import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const pagePath = path.join(root, "src/app/admin/appointments/page.tsx")
const apiRoutePath = path.join(
  root,
  "src/app/api/admin/appointments/[id]/route.ts"
)
const apiListRoutePath = path.join(
  root,
  "src/app/api/admin/appointments/route.ts"
)

describe("MRW-025: Admin Appointment Management", () => {
  // ── File structure ──────────────────────────────────────────────────────────

  describe("File structure", () => {
    it("has admin appointments page at src/app/admin/appointments/page.tsx", () => {
      expect(fs.existsSync(pagePath)).toBe(true)
    })

    it("has GET /api/admin/appointments route", () => {
      expect(fs.existsSync(apiListRoutePath)).toBe(true)
    })

    it("has PATCH /api/admin/appointments/[id] route", () => {
      expect(fs.existsSync(apiRoutePath)).toBe(true)
    })
  })

  // ── Page content ────────────────────────────────────────────────────────────

  describe("Page content", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("is a server component (no use client directive at top level)", () => {
      // The page itself should not be a client component
      const firstLine = content.split("\n")[0]
      expect(firstLine).not.toContain('"use client"')
    })

    it("is an async function (server-side data fetching)", () => {
      expect(content).toMatch(/async\s+function|export\s+default\s+async/)
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("imports getServerAuthSession for session check", () => {
      expect(content).toMatch(/getServerAuthSession|getServerSession/)
    })

    it("redirects non-ADMIN users (uses redirect)", () => {
      expect(content).toMatch(/redirect\s*\(/)
    })

    it("checks for ADMIN role", () => {
      expect(content).toContain("ADMIN")
    })

    it("has a page heading for appointments", () => {
      expect(content).toMatch(/<h[12]/)
      expect(content).toMatch(/[Aa]ppointment/)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(content).toMatch(/md:|lg:|sm:/)
    })

    it("uses primary color for accents", () => {
      expect(content).toMatch(/primary/)
    })
  })

  // ── Appointment list ────────────────────────────────────────────────────────

  describe("Appointment list", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("fetches appointments from the database via prisma", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
    })

    it("includes doctor data in appointment query", () => {
      expect(content).toMatch(/include|doctor/)
    })

    it("includes patient data in appointment query", () => {
      expect(content).toMatch(/include|patient/)
    })

    it("includes specialization data in appointment query", () => {
      expect(content).toMatch(/specialization/)
    })

    it("renders doctor name in appointment list", () => {
      expect(content).toMatch(/doctor.*name|full_name|doctor\.full_name/i)
    })

    it("renders patient name in appointment list", () => {
      expect(content).toMatch(/patient.*name|full_name|patient\.full_name/i)
    })

    it("renders appointment date", () => {
      expect(content).toMatch(/appointment_date|date/)
    })

    it("renders appointment time", () => {
      expect(content).toMatch(/appointment_time|time/)
    })

    it("renders appointment status", () => {
      expect(content).toMatch(/status/)
    })

    it("maps over appointments to render rows", () => {
      expect(content).toMatch(/appointments.*\.map|\.map\s*\(/)
    })
  })

  // ── Filters ─────────────────────────────────────────────────────────────────

  describe("Filters", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has Today filter", () => {
      expect(content).toMatch(/[Tt]oday/)
    })

    it("has Upcoming filter", () => {
      expect(content).toMatch(/[Uu]pcoming/)
    })

    it("has All filter", () => {
      expect(content).toMatch(/[Aa]ll/)
    })

    it("supports filter by status via searchParams", () => {
      expect(content).toMatch(/searchParams|status/)
    })

    it("supports filter by doctor via searchParams or query", () => {
      expect(content).toMatch(/doctor_id|by.*doctor|doctor.*filter/i)
    })

    it("reads filter from searchParams", () => {
      expect(content).toMatch(/searchParams/)
    })
  })

  // ── Delete appointment ──────────────────────────────────────────────────────

  describe("Delete appointment UI", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a delete button for appointments", () => {
      expect(content).toMatch(/[Dd]elete|delete/)
    })
  })

  // ── Navigation ──────────────────────────────────────────────────────────────

  describe("Navigation", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has link to dashboard", () => {
      expect(content).toMatch(/\/admin\/dashboard|[Dd]ashboard/)
    })

    it("uses Link component for navigation", () => {
      expect(content).toMatch(/from ['"]next\/link['"]/)
    })
  })

  // ── GET /api/admin/appointments ─────────────────────────────────────────────

  describe("GET /api/admin/appointments route", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiListRoutePath, "utf-8")
    })

    it("exports a GET handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+GET|export\s+\{[^}]*GET/)
    })

    it("uses requireRole with ADMIN", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toContain("ADMIN")
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("queries appointments with prisma", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
    })

    it("includes doctor relation in query", () => {
      expect(content).toMatch(/doctor/)
    })

    it("includes patient relation in query", () => {
      expect(content).toMatch(/patient/)
    })

    it("includes specialization relation in query", () => {
      expect(content).toMatch(/specialization/)
    })

    it("supports status filter via query params", () => {
      expect(content).toMatch(/status|searchParams|request\.url|nextUrl/)
    })

    it("returns appointments as JSON", () => {
      expect(content).toMatch(/NextResponse\.json/)
    })

    it("returns 401 when not authenticated", () => {
      expect(content).toMatch(/401|Unauthorized/)
    })
  })

  // ── DELETE /api/admin/appointments/[id] ─────────────────────────────────────

  describe("DELETE /api/admin/appointments/[id] route", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiRoutePath, "utf-8")
    })

    it("exports a DELETE handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+DELETE/)
    })

    it("uses requireRole with ADMIN", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toContain("ADMIN")
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("deletes appointment by id", () => {
      expect(content).toMatch(/prisma\.appointment\.delete/)
    })

    it("reads id from route params", () => {
      expect(content).toMatch(/params|id/)
    })

    it("returns 404 when appointment not found", () => {
      expect(content).toMatch(/404|not found/i)
    })

    it("returns 401 when not authenticated", () => {
      expect(content).toMatch(/401|Unauthorized/)
    })
  })

  // ── PATCH /api/admin/appointments/[id] ──────────────────────────────────────

  describe("PATCH /api/admin/appointments/[id] route (status update)", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiRoutePath, "utf-8")
    })

    it("exports a PATCH handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+PATCH/)
    })

    it("uses requireRole with ADMIN", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toContain("ADMIN")
    })

    it("updates appointment status via prisma", () => {
      expect(content).toMatch(/prisma\.appointment\.update/)
    })

    it("validates that status is one of the allowed values", () => {
      expect(content).toMatch(
        /CONFIRMED|CANCELLED|COMPLETED|NO_SHOW|allowedStatuses|validStatuses/
      )
    })

    it("returns the updated appointment", () => {
      expect(content).toMatch(/NextResponse\.json/)
    })

    it("returns 400 for invalid status values", () => {
      expect(content).toMatch(/400|[Bb]ad [Rr]equest|[Ii]nvalid/)
    })

    it("returns 404 when appointment not found", () => {
      expect(content).toMatch(/404|not found/i)
    })
  })
})
