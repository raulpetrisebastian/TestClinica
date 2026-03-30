import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const pagePath = path.join(root, "src/app/admin/dashboard/page.tsx")

describe("MRW-022: Admin Dashboard Overview", () => {
  describe("File structure", () => {
    it("has admin dashboard page at src/app/admin/dashboard/page.tsx", () => {
      expect(fs.existsSync(pagePath)).toBe(true)
    })
  })

  describe("Page content", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("is a server component (no use client directive)", () => {
      expect(content).not.toContain('"use client"')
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

    it("redirects non-ADMIN users (uses redirect or notFound)", () => {
      expect(content).toMatch(/redirect\s*\(|notFound\s*\(/)
    })

    it("checks for ADMIN role", () => {
      expect(content).toContain("ADMIN")
    })
  })

  describe("Stats cards", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("counts total patients (users with PATIENT role)", () => {
      expect(content).toMatch(/PATIENT|patient/)
      expect(content).toMatch(/count|Count/)
    })

    it("counts total doctors", () => {
      expect(content).toMatch(/prisma\.doctor\.count|doctor.*count|count.*doctor/i)
    })

    it("counts total appointments", () => {
      expect(content).toMatch(/prisma\.appointment\.count|appointment.*count|count.*appointment/i)
    })

    it("counts today's appointments", () => {
      expect(content).toMatch(/today|gte.*new Date|appointment_date/)
    })

    it("renders total patients stat card", () => {
      expect(content).toMatch(/[Tt]otal\s+[Pp]atients?|[Pp]atients?\s+[Tt]otal/)
    })

    it("renders total doctors stat card", () => {
      expect(content).toMatch(/[Tt]otal\s+[Dd]octors?|[Dd]octors?\s+[Tt]otal/)
    })

    it("renders total appointments stat card", () => {
      expect(content).toMatch(/[Tt]otal\s+[Aa]ppointments?|[Aa]ppointments?\s+[Tt]otal/)
    })

    it("renders today's appointments stat card", () => {
      expect(content).toMatch(/[Tt]oday['s]*\s+[Aa]ppointments?|[Aa]ppointments?.*[Tt]oday/i)
    })
  })

  describe("Quick filter buttons", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has Today filter button or link", () => {
      expect(content).toMatch(/Today/)
    })

    it("has Upcoming filter button or link", () => {
      expect(content).toMatch(/Upcoming/)
    })

    it("has All filter button or link", () => {
      expect(content).toMatch(/All/)
    })
  })

  describe("Appointment list", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("fetches recent appointments from the database", () => {
      expect(content).toMatch(/prisma\.appointment\.findMany/)
    })

    it("includes doctor data in appointment query", () => {
      expect(content).toMatch(/include|doctor/)
    })

    it("includes patient data in appointment query", () => {
      expect(content).toMatch(/include|patient/)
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

  describe("Navigation sidebar/tabs", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has link to user management", () => {
      expect(content).toMatch(/\/admin\/users|[Uu]ser.*[Mm]anagement|[Mm]anage.*[Uu]sers/)
    })

    it("has link to doctor management", () => {
      expect(content).toMatch(/\/admin\/doctors|[Dd]octor.*[Mm]anagement|[Mm]anage.*[Dd]octors/)
    })

    it("has link to appointment management", () => {
      expect(content).toMatch(/\/admin\/appointments|[Aa]ppointment.*[Mm]anagement|[Mm]anage.*[Aa]ppointments/)
    })

    it("uses Link component for navigation", () => {
      expect(content).toMatch(/import.*Link.*next\/link|from ['"]next\/link['"]/)
    })
  })

  describe("Layout and styling", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a page heading", () => {
      expect(content).toMatch(/<h[12]/)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(content).toMatch(/md:|lg:|sm:/)
    })

    it("uses grid layout for stat cards", () => {
      expect(content).toMatch(/grid.*cols|grid-cols/)
    })

    it("uses primary color for accents", () => {
      expect(content).toMatch(/primary/)
    })
  })
})
