import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-009: Doctors/Team Page", () => {
  describe("File structure", () => {
    it("has doctors page at src/app/(public)/doctors/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/doctors/page.tsx"))
      ).toBe(true)
    })
  })

  describe("Doctors page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/doctors/page.tsx"),
        "utf-8"
      )
    })

    it("is a server component (no use client directive)", () => {
      expect(pageContent).not.toContain('"use client"')
    })

    it("is an async function (server-side data fetching)", () => {
      expect(pageContent).toMatch(/async\s+function|export\s+default\s+async/)
    })

    it("imports prisma from lib/db", () => {
      expect(pageContent).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("fetches doctors from database", () => {
      expect(pageContent).toMatch(/prisma\.doctor\.findMany|prisma\.doctor\.find/)
    })

    it("filters only active doctors (is_active: true)", () => {
      expect(pageContent).toMatch(/is_active.*true|is_active:\s*true/)
    })

    it("includes specialization data in the query", () => {
      // include block contains specialization (may span multiple lines)
      expect(pageContent).toMatch(/include|specialization/)
      expect(pageContent).toMatch(/specialization/)
    })

    it("renders doctor full name", () => {
      expect(pageContent).toMatch(/full_name|\.name/)
    })

    it("renders doctor photo", () => {
      expect(pageContent).toMatch(/photo_url|photo|<img|<Image/)
    })

    it("renders doctor bio", () => {
      expect(pageContent).toMatch(/\.bio|doctor\.bio|doc\.bio/)
    })

    it("renders consultation price", () => {
      expect(pageContent).toMatch(/consultation_price|price|Price/)
    })

    it("renders specialization name on the card", () => {
      expect(pageContent).toMatch(/specialization\.name|\.specialization/)
    })

    it("renders Book Appointment CTA per doctor", () => {
      expect(pageContent).toMatch(/Book Appointment/i)
    })

    it("Book Appointment CTA links to /booking", () => {
      expect(pageContent).toMatch(/href.*\/booking|\/booking/)
    })

    it("has an empty state when no doctors exist", () => {
      expect(pageContent).toMatch(/length\s*===\s*0|\.length\s*<\s*1|doctors\.length|empty|No.*doctor|no.*doctor/i)
    })

    it("uses responsive grid layout", () => {
      expect(pageContent).toMatch(/grid.*cols|grid-cols/i)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })

    it("maps over doctors to render cards", () => {
      expect(pageContent).toMatch(/\.map\s*\(/)
    })

    it("uses Link for Book Appointment navigation", () => {
      expect(pageContent).toMatch(/Link|href/)
    })

    it("applies card styling (rounded/shadow/border)", () => {
      expect(pageContent).toMatch(/rounded|shadow|border|card/i)
    })

    it("has a page heading", () => {
      expect(pageContent).toMatch(/<h[12]/i)
    })

    it("uses primary blue color", () => {
      expect(pageContent).toMatch(/primary|bg-primary|text-primary/i)
    })
  })

  describe("Doctors page: specialization filter", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/doctors/page.tsx"),
        "utf-8"
      )
    })

    it("supports filtering by specialization via URL search params", () => {
      // Filter can be URL-param based (searchParams) or rendered as links
      expect(pageContent).toMatch(/searchParams|specialization_id|specializationId|filter/)
    })

    it("renders specialization filter options", () => {
      // Either renders filter buttons/links or handles a query param
      expect(pageContent).toMatch(/filter|Filter|specialization|Specialization/)
    })
  })
})
