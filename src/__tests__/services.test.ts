import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-008: Services Page", () => {
  describe("File structure", () => {
    it("has services page at src/app/(public)/services/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/services/page.tsx"))
      ).toBe(true)
    })
  })

  describe("Services page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/services/page.tsx"),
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

    it("fetches specializations from database", () => {
      expect(pageContent).toMatch(/prisma\.specialization\.findMany|prisma\.specialization\.find/)
    })

    it("includes doctors in the specialization query (for price range)", () => {
      expect(pageContent).toMatch(/include|doctors/)
    })

    it("renders specialization name", () => {
      // Each card renders the specialization name
      expect(pageContent).toMatch(/\.name|specialization\.name|spec\.name/)
    })

    it("renders description", () => {
      expect(pageContent).toMatch(/\.description|specialization\.description|spec\.description/)
    })

    it("renders price range", () => {
      expect(pageContent).toMatch(/price|Price|consultation_price/)
    })

    it("renders Book Now CTA on each card", () => {
      expect(pageContent).toMatch(/Book Now/i)
    })

    it("Book Now CTA links to /booking", () => {
      expect(pageContent).toMatch(/href.*\/booking|\/booking/)
    })

    it("has an empty state when no specializations exist", () => {
      expect(pageContent).toMatch(/length\s*===\s*0|\.length\s*<\s*1|specializations\.length|empty|no.*service|No.*service/i)
    })

    it("uses responsive grid layout", () => {
      expect(pageContent).toMatch(/grid.*cols|grid-cols/i)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })
  })

  describe("Services page: card structure", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/services/page.tsx"),
        "utf-8"
      )
    })

    it("maps over specializations to render cards", () => {
      expect(pageContent).toMatch(/\.map\s*\(/)
    })

    it("uses Link for Book Now navigation", () => {
      expect(pageContent).toMatch(/Link|href/)
    })

    it("applies card styling (rounded/shadow/border)", () => {
      expect(pageContent).toMatch(/rounded|shadow|border|card/i)
    })
  })

  describe("Services page: visual aesthetics", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/services/page.tsx"),
        "utf-8"
      )
    })

    it("uses primary blue color", () => {
      expect(pageContent).toMatch(/primary|bg-primary|text-primary/i)
    })

    it("has a page heading", () => {
      expect(pageContent).toMatch(/<h[12]/i)
    })
  })
})
