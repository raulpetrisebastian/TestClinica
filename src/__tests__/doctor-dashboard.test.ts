import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const pagePath = path.join(root, "src/app/doctor/dashboard/page.tsx")
const clientPath = path.join(root, "src/app/doctor/dashboard/DoctorDashboardClient.tsx")
const apiListRoutePath = path.join(root, "src/app/api/doctor/appointments/route.ts")
const apiPatchRoutePath = path.join(root, "src/app/api/doctor/appointments/[id]/route.ts")

describe("MRW-021: Doctor Dashboard", () => {
  // ── File structure ──────────────────────────────────────────────────────────

  describe("File structure", () => {
    it("has doctor dashboard page at src/app/doctor/dashboard/page.tsx", () => {
      expect(fs.existsSync(pagePath)).toBe(true)
    })

    it("has GET /api/doctor/appointments route", () => {
      expect(fs.existsSync(apiListRoutePath)).toBe(true)
    })

    it("has PATCH /api/doctor/appointments/[id] route", () => {
      expect(fs.existsSync(apiPatchRoutePath)).toBe(true)
    })
  })

  // ── Server page content ─────────────────────────────────────────────────────

  describe("Page (server component) content", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("is a server component (no use client directive at top level)", () => {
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

    it("redirects non-DOCTOR users (uses redirect)", () => {
      expect(content).toMatch(/redirect\s*\(/)
    })

    it("checks for DOCTOR role", () => {
      expect(content).toContain("DOCTOR")
    })

    it("looks up the doctor record by user_id", () => {
      expect(content).toMatch(/doctor.*user_id|user_id.*doctor|prisma\.doctor\.findUnique|prisma\.doctor\.findFirst/)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(content).toMatch(/md:|lg:|sm:/)
    })

    it("has a page heading", () => {
      expect(content).toMatch(/<h[12]/)
    })

    it("uses primary color for accents", () => {
      expect(content).toMatch(/primary/)
    })
  })

  // ── Today's appointments ────────────────────────────────────────────────────

  describe("Today's appointments", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("fetches today's appointments from the database", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
    })

    it("filters appointments by doctor_id (own appointments only)", () => {
      expect(content).toMatch(/doctor_id/)
    })

    it("filters by today's date", () => {
      expect(content).toMatch(/today|appointment_date|gte.*new Date|new Date.*gte/i)
    })

    it("includes patient data in appointment query", () => {
      expect(content).toMatch(/include.*patient|patient.*include/i)
    })

    it("renders patient name", () => {
      expect(content).toMatch(/patient.*full_name|full_name.*patient|patient\.full_name/i)
    })

    it("renders appointment time", () => {
      expect(content).toMatch(/appointment_time|time/)
    })

    it("renders appointment status", () => {
      expect(content).toMatch(/status/)
    })

    it("maps over today's appointments", () => {
      expect(content).toMatch(/todayAppointments.*\.map|\.map\s*\(/)
    })
  })

  // ── Upcoming appointments count ─────────────────────────────────────────────

  describe("Upcoming appointments count", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("counts upcoming appointments for the doctor", () => {
      expect(content).toMatch(/upcomingCount|upcoming.*count|count.*upcoming|prisma\.appointment\.count/i)
    })

    it("renders upcoming appointments count stat", () => {
      expect(content).toMatch(/[Uu]pcoming/)
    })
  })

  // ── Status update UI ────────────────────────────────────────────────────────

  describe("Status update capability", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has status update UI (imports or renders client component)", () => {
      // Either the page itself includes update buttons or it delegates to a client component
      expect(content).toMatch(/DoctorDashboardClient|status.*update|COMPLETED|NO_SHOW|complete|no.show/i)
    })

    it("passes appointments as props to client component or renders inline", () => {
      expect(content).toMatch(/DoctorDashboardClient|todayAppointments|appointments/)
    })
  })

  // ── Client component content ────────────────────────────────────────────────

  describe("DoctorDashboardClient component", () => {
    let content: string

    beforeAll(() => {
      if (fs.existsSync(clientPath)) {
        content = fs.readFileSync(clientPath, "utf-8")
      } else {
        content = ""
      }
    })

    it("is a client component (use client directive)", () => {
      if (!fs.existsSync(clientPath)) {
        // If no separate client file, the page itself must have status update capability
        const pageContent = fs.readFileSync(pagePath, "utf-8")
        expect(pageContent).toMatch(/COMPLETED|NO_SHOW|status.*update/i)
        return
      }
      expect(content).toContain('"use client"')
    })

    it("has COMPLETED status option", () => {
      if (!fs.existsSync(clientPath)) {
        const pageContent = fs.readFileSync(pagePath, "utf-8")
        expect(pageContent).toMatch(/COMPLETED/)
        return
      }
      expect(content).toMatch(/COMPLETED/)
    })

    it("has NO_SHOW status option", () => {
      if (!fs.existsSync(clientPath)) {
        const pageContent = fs.readFileSync(pagePath, "utf-8")
        expect(pageContent).toMatch(/NO_SHOW/)
        return
      }
      expect(content).toMatch(/NO_SHOW/)
    })

    it("calls PATCH /api/doctor/appointments/[id] for status updates", () => {
      if (!fs.existsSync(clientPath)) {
        const pageContent = fs.readFileSync(pagePath, "utf-8")
        expect(pageContent).toMatch(/\/api\/doctor\/appointments/)
        return
      }
      expect(content).toMatch(/\/api\/doctor\/appointments/)
    })

    it("uses fetch with PATCH method for status update", () => {
      if (!fs.existsSync(clientPath)) {
        const pageContent = fs.readFileSync(pagePath, "utf-8")
        expect(pageContent).toMatch(/PATCH|method.*PATCH/i)
        return
      }
      expect(content).toMatch(/PATCH|method.*PATCH/i)
    })
  })

  // ── GET /api/doctor/appointments ────────────────────────────────────────────

  describe("GET /api/doctor/appointments route", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiListRoutePath, "utf-8")
    })

    it("exports a GET handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+GET|export\s+\{[^}]*GET/)
    })

    it("uses requireRole with DOCTOR", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toContain("DOCTOR")
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("looks up doctor record by session user id", () => {
      expect(content).toMatch(/doctor.*user_id|user_id.*doctor|prisma\.doctor\.findUnique|prisma\.doctor\.findFirst/)
    })

    it("queries appointments filtered by doctor_id (own appointments only)", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
      expect(content).toMatch(/doctor_id/)
    })

    it("includes patient relation in query", () => {
      expect(content).toMatch(/patient/)
    })

    it("includes specialization relation in query", () => {
      expect(content).toMatch(/specialization/)
    })

    it("returns 404 when doctor record not found for user", () => {
      expect(content).toMatch(/404|not found/i)
    })

    it("returns appointments as JSON", () => {
      expect(content).toMatch(/NextResponse\.json/)
    })

    it("returns 401 when not authenticated", () => {
      expect(content).toMatch(/401|Unauthorized/)
    })
  })

  // ── PATCH /api/doctor/appointments/[id] ─────────────────────────────────────

  describe("PATCH /api/doctor/appointments/[id] route", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiPatchRoutePath, "utf-8")
    })

    it("exports a PATCH handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+PATCH/)
    })

    it("uses requireRole with DOCTOR", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toContain("DOCTOR")
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("validates status is COMPLETED or NO_SHOW (doctor-allowed transitions only)", () => {
      expect(content).toMatch(/COMPLETED/)
      expect(content).toMatch(/NO_SHOW/)
    })

    it("verifies the appointment belongs to the logged-in doctor (server-side)", () => {
      expect(content).toMatch(/doctor_id/)
    })

    it("updates appointment status via prisma", () => {
      expect(content).toMatch(/prisma\.appointment\.update/)
    })

    it("returns the updated appointment", () => {
      expect(content).toMatch(/NextResponse\.json/)
    })

    it("returns 400 for invalid status values", () => {
      expect(content).toMatch(/400|[Bb]ad [Rr]equest|[Ii]nvalid/)
    })

    it("returns 403 or 404 when appointment does not belong to this doctor", () => {
      expect(content).toMatch(/403|404|[Ff]orbidden|not found/i)
    })

    it("returns 401 when not authenticated", () => {
      expect(content).toMatch(/401|Unauthorized/)
    })
  })

  // ── Access control ──────────────────────────────────────────────────────────

  describe("Access control — doctor sees only own appointments", () => {
    it("page filters appointments by the logged-in doctor's id", () => {
      const pageContent = fs.readFileSync(pagePath, "utf-8")
      // Must use doctor_id as a where clause in the Prisma query
      expect(pageContent).toMatch(/doctor_id/)
    })

    it("page does not expose other doctors' appointments (no unfiltered findMany)", () => {
      const pageContent = fs.readFileSync(pagePath, "utf-8")
      // The query must include a where clause with doctor_id
      expect(pageContent).toMatch(/where.*doctor_id|doctor_id.*where/i)
    })

    it("API route filters appointments by doctor_id resolved from session", () => {
      const apiContent = fs.readFileSync(apiListRoutePath, "utf-8")
      expect(apiContent).toMatch(/doctor_id/)
      // Must resolve doctor from session user, not from a URL param
      expect(apiContent).toMatch(/session\.user\.id|session\.user/)
    })

    it("PATCH route verifies appointment ownership before updating", () => {
      const patchContent = fs.readFileSync(apiPatchRoutePath, "utf-8")
      // Must check the appointment belongs to this doctor
      expect(patchContent).toMatch(/doctor_id/)
    })
  })

  // ── No admin controls ───────────────────────────────────────────────────────

  describe("No admin controls visible", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("does not link to admin management pages", () => {
      expect(content).not.toMatch(/\/admin\/users|\/admin\/doctors/)
    })

    it("does not contain admin-only management UI labels", () => {
      expect(content).not.toMatch(/User Management|Doctor Management/)
    })
  })
})
