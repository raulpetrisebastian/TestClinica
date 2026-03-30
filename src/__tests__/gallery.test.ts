import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-026: Gallery Page", () => {
  describe("File structure", () => {
    it("has gallery page at src/app/(public)/gallery/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/gallery/page.tsx"))
      ).toBe(true)
    })
  })

  describe("Gallery page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/gallery/page.tsx"),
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

    it("fetches gallery items from database", () => {
      expect(pageContent).toMatch(/prisma\.galleryItem\.findMany|prisma\.galleryItem\.find/)
    })

    it("filters only visible gallery items (is_visible: true)", () => {
      expect(pageContent).toMatch(/is_visible.*true|is_visible:\s*true/)
    })

    it("sorts gallery items by sort_order", () => {
      expect(pageContent).toMatch(/sort_order|orderBy/)
    })

    it("renders images with alt text", () => {
      expect(pageContent).toMatch(/alt_text|alt=|\.alt/)
    })

    it("renders image URLs from gallery items", () => {
      expect(pageContent).toMatch(/image_url|\.image_url|src.*image/)
    })

    it("uses Next.js Image component", () => {
      expect(pageContent).toMatch(/<Image|next\/image/)
    })

    it("has an empty state when no gallery items exist", () => {
      expect(pageContent).toMatch(/length\s*===\s*0|\.length\s*<\s*1|galleryItems\.length|empty|No.*image|no.*image|No.*photo|no.*photo/i)
    })

    it("uses responsive grid layout", () => {
      expect(pageContent).toMatch(/grid.*cols|grid-cols/i)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })

    it("maps over gallery items to render images", () => {
      expect(pageContent).toMatch(/\.map\s*\(/)
    })

    it("has a page heading", () => {
      expect(pageContent).toMatch(/<h[12]/i)
    })

    it("uses primary blue color for medical aesthetic", () => {
      expect(pageContent).toMatch(/primary|bg-primary|text-primary/i)
    })

    it("applies rounded or overflow-hidden styling to images", () => {
      expect(pageContent).toMatch(/rounded|overflow-hidden/i)
    })

    it("has a page title/metadata export", () => {
      expect(pageContent).toMatch(/metadata|title/)
    })
  })

  describe("Gallery page: card structure", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/gallery/page.tsx"),
        "utf-8"
      )
    })

    it("uses a unique key for each gallery item", () => {
      expect(pageContent).toMatch(/key=/)
    })

    it("each image has fill or width/height props for Next.js Image", () => {
      expect(pageContent).toMatch(/fill|width.*height|sizes/)
    })
  })
})
