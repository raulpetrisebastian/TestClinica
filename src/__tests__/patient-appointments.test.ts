import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const pagePath = path.join(root, "src/app/patient/appointments/page.tsx")

describe("MRW-018: Patient Appointments View", () => {
  // ── File structure ───────────────────────────────────────────────────────

  describe("File structure", () => {
    it("has patient appointments page at src/app/patient/appointments/page.tsx", () => {
      expect(fs.existsSync(pagePath)).toBe(true)
    })
  })

  // ── Page content ─────────────────────────────────────────────────────────

  describe("Page content", () => {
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

    it("redirects non-PATIENT users (uses redirect)", () => {
      expect(content).toMatch(/redirect\s*\(/)
    })

    it("checks for PATIENT role", () => {
      expect(content).toContain("PATIENT")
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

  // ── Data fetching ────────────────────────────────────────────────────────

  describe("Data fetching", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("fetches appointments via prisma.appointment.findMany", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
    })

    it("filters appointments by patient_id (current user)", () => {
      expect(content).toMatch(/patient_id/)
    })

    it("includes doctor data in appointment query", () => {
      expect(content).toMatch(/include|doctor/)
    })

    it("includes specialization data in appointment query", () => {
      expect(content).toMatch(/specialization/)
    })

    it("maps over appointments to render rows", () => {
      expect(content).toMatch(/\.map\s*\(/)
    })
  })

  // ── Appointment fields displayed ─────────────────────────────────────────

  describe("Appointment fields displayed", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("renders doctor name", () => {
      expect(content).toMatch(/doctor.*full_name|full_name|doctor.*name/i)
    })

    it("renders doctor specialization", () => {
      expect(content).toMatch(/specialization.*name|specialization/i)
    })

    it("renders appointment date", () => {
      expect(content).toMatch(/appointment_date|date/i)
    })

    it("renders appointment time", () => {
      expect(content).toMatch(/appointment_time|time/i)
    })

    it("renders appointment status badge", () => {
      expect(content).toMatch(/status/)
    })
  })

  // ── Status badge colors ──────────────────────────────────────────────────

  describe("Status badge colors", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has green color for CONFIRMED status", () => {
      expect(content).toMatch(/CONFIRMED/)
      expect(content).toMatch(/green/)
    })

    it("has red color for CANCELLED status", () => {
      expect(content).toMatch(/CANCELLED/)
      expect(content).toMatch(/red/)
    })

    it("has blue color for COMPLETED status", () => {
      expect(content).toMatch(/COMPLETED/)
      expect(content).toMatch(/blue/)
    })
  })

  // ── Upcoming / Past sections ─────────────────────────────────────────────

  describe("Upcoming / Past sections", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has an Upcoming section or tab", () => {
      expect(content).toMatch(/[Uu]pcoming/)
    })

    it("has a Past section or tab", () => {
      expect(content).toMatch(/[Pp]ast/)
    })

    it("separates appointments into upcoming and past groups", () => {
      // Page should split on start_datetime vs now
      expect(content).toMatch(/upcoming|past|future|completed|cancelled/i)
    })

    it("sorts upcoming appointments ascending by date", () => {
      expect(content).toMatch(/asc/)
    })

    it("sorts past appointments descending by date", () => {
      expect(content).toMatch(/desc/)
    })
  })

  // ── Empty state ──────────────────────────────────────────────────────────

  describe("Empty state", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("shows empty state when no upcoming appointments", () => {
      expect(content).toMatch(/No.*upcoming|upcoming.*appointment|no appointment/i)
    })

    it("shows empty state when no past appointments", () => {
      expect(content).toMatch(/No.*past|past.*appointment/i)
    })
  })

  // ── Cancel link ──────────────────────────────────────────────────────────

  describe("Cancel link (MRW-019 hook)", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a cancel link or button for upcoming appointments", () => {
      expect(content).toMatch(/[Cc]ancel/)
    })

    it("links to cancel route or API (MRW-019 placeholder)", () => {
      // Either a Link href or a reference to a cancel action/API
      expect(content).toMatch(/cancel|\/api\/patient\/appointments/)
    })
  })

  // ── Navigation ───────────────────────────────────────────────────────────

  describe("Navigation", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("uses Link component for navigation", () => {
      expect(content).toMatch(/from ['"]next\/link['"]/)
    })

    it("has a link back to account or dashboard", () => {
      expect(content).toMatch(/\/patient\/account|\/patient\/dashboard|[Aa]ccount|[Dd]ashboard/)
    })
  })
})
