import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-011: Reviews Section", () => {
  describe("File structure", () => {
    it("has reviews page at src/app/(public)/reviews/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/reviews/page.tsx"))
      ).toBe(true)
    })
  })

  describe("Reviews page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/reviews/page.tsx"),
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

    it("fetches reviews from database", () => {
      expect(pageContent).toMatch(/prisma\.review\.findMany|prisma\.review\.find/)
    })

    it("filters only published reviews (is_published: true)", () => {
      expect(pageContent).toMatch(/is_published.*true|is_published:\s*true/)
    })

    it("sorts reviews by most recent (created_at desc)", () => {
      expect(pageContent).toMatch(/orderBy|created_at|desc/)
    })

    it("renders patient name", () => {
      expect(pageContent).toMatch(/patient_name|\.patient_name/)
    })

    it("renders star rating", () => {
      expect(pageContent).toMatch(/rating|star|Star/)
    })

    it("renders review text", () => {
      expect(pageContent).toMatch(/\.text|review\.text/)
    })

    it("renders review date", () => {
      expect(pageContent).toMatch(/created_at|date|Date/)
    })

    it("has an empty state when no reviews exist", () => {
      expect(pageContent).toMatch(/length\s*===\s*0|\.length\s*<\s*1|reviews\.length|empty|No.*review|no.*review/i)
    })

    it("uses responsive grid layout", () => {
      expect(pageContent).toMatch(/grid.*cols|grid-cols/i)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })

    it("maps over reviews to render cards", () => {
      expect(pageContent).toMatch(/\.map\s*\(/)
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

  describe("Reviews page: star rendering", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/reviews/page.tsx"),
        "utf-8"
      )
    })

    it("renders stars using Array.from or array loop", () => {
      expect(pageContent).toMatch(/Array\.from|length.*5|\.map.*star|star.*map/i)
    })

    it("uses aria-label for accessibility on star rating", () => {
      expect(pageContent).toMatch(/aria-label/)
    })
  })

  describe("Reviews page: metadata", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/reviews/page.tsx"),
        "utf-8"
      )
    })

    it("exports metadata for SEO", () => {
      expect(pageContent).toMatch(/export.*metadata|metadata\s*=/)
    })

    it("metadata includes a title", () => {
      expect(pageContent).toMatch(/title/)
    })
  })
})
