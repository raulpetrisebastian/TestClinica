import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-007: Home Page", () => {
  describe("File structure", () => {
    it("has home page at src/app/(public)/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/page.tsx"))
      ).toBe(true)
    })

    it("has HeroSection component at src/components/shared/HeroSection.tsx", () => {
      expect(
        fs.existsSync(
          path.join(root, "src/components/shared/HeroSection.tsx")
        )
      ).toBe(true)
    })

    it("has ServiceCard component at src/components/shared/ServiceCard.tsx", () => {
      expect(
        fs.existsSync(
          path.join(root, "src/components/shared/ServiceCard.tsx")
        )
      ).toBe(true)
    })

    it("has TrustIndicators component at src/components/shared/TrustIndicators.tsx", () => {
      expect(
        fs.existsSync(
          path.join(root, "src/components/shared/TrustIndicators.tsx")
        )
      ).toBe(true)
    })

    it("has ReviewCard component at src/components/shared/ReviewCard.tsx", () => {
      expect(
        fs.existsSync(
          path.join(root, "src/components/shared/ReviewCard.tsx")
        )
      ).toBe(true)
    })
  })

  describe("Home page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
    })

    it("is a server component (no use client directive)", () => {
      expect(pageContent).not.toContain('"use client"')
    })

    it("renders HeroSection", () => {
      expect(pageContent).toContain("HeroSection")
    })

    it("renders clinic presentation section", () => {
      expect(pageContent).toMatch(/about|presentation|clinic|who we are/i)
    })

    it("renders featured services section", () => {
      expect(pageContent).toMatch(/service|ServiceCard/i)
    })

    it("renders TrustIndicators", () => {
      expect(pageContent).toContain("TrustIndicators")
    })

    it("renders reviews/testimonials section", () => {
      expect(pageContent).toMatch(/review|testimonial|ReviewCard/i)
    })

    it("renders gallery section", () => {
      expect(pageContent).toMatch(/gallery|Gallery/i)
    })
  })

  describe("HeroSection component", () => {
    let heroContent: string

    beforeAll(() => {
      heroContent = fs.readFileSync(
        path.join(root, "src/components/shared/HeroSection.tsx"),
        "utf-8"
      )
    })

    it("displays a prominent headline", () => {
      // h1 tag for SEO importance
      expect(heroContent).toMatch(/<h1/i)
    })

    it("displays subtext / description below headline", () => {
      // paragraph text beneath headline
      expect(heroContent).toMatch(/<p/i)
    })

    it("includes a Book Appointment CTA link/button", () => {
      expect(heroContent).toMatch(/Book Appointment/i)
    })

    it("CTA links to booking or appointment path", () => {
      expect(heroContent).toMatch(/href.*booking|href.*appointment|\/booking|\/appointment/i)
    })

    it("uses medical blue primary color", () => {
      expect(heroContent).toMatch(/primary|bg-primary|text-primary/i)
    })

    it("is responsive (uses responsive Tailwind classes)", () => {
      expect(heroContent).toMatch(/md:|lg:|sm:/i)
    })
  })

  describe("ServiceCard component", () => {
    let serviceCardContent: string

    beforeAll(() => {
      serviceCardContent = fs.readFileSync(
        path.join(root, "src/components/shared/ServiceCard.tsx"),
        "utf-8"
      )
    })

    it("accepts a title prop", () => {
      expect(serviceCardContent).toMatch(/title/i)
    })

    it("accepts a description prop", () => {
      expect(serviceCardContent).toMatch(/description/i)
    })

    it("accepts an icon or image prop", () => {
      expect(serviceCardContent).toMatch(/icon|image|Icon/i)
    })

    it("uses card styling", () => {
      expect(serviceCardContent).toMatch(/card|rounded|shadow|border/i)
    })
  })

  describe("TrustIndicators component", () => {
    let trustContent: string

    beforeAll(() => {
      trustContent = fs.readFileSync(
        path.join(root, "src/components/shared/TrustIndicators.tsx"),
        "utf-8"
      )
    })

    it("shows years of experience stat", () => {
      expect(trustContent).toMatch(/year|experience|Years/i)
    })

    it("shows patients served stat", () => {
      expect(trustContent).toMatch(/patient|Patients/i)
    })

    it("shows doctors count stat", () => {
      expect(trustContent).toMatch(/doctor|Doctor/i)
    })

    it("displays numeric values for each indicator", () => {
      // Should have some numeric content
      expect(trustContent).toMatch(/\d+/)
    })
  })

  describe("ReviewCard component", () => {
    let reviewContent: string

    beforeAll(() => {
      reviewContent = fs.readFileSync(
        path.join(root, "src/components/shared/ReviewCard.tsx"),
        "utf-8"
      )
    })

    it("accepts a name prop for the reviewer", () => {
      expect(reviewContent).toMatch(/name/i)
    })

    it("accepts a review text / quote prop", () => {
      expect(reviewContent).toMatch(/review|quote|text|comment/i)
    })

    it("accepts a rating prop or displays stars", () => {
      expect(reviewContent).toMatch(/rating|star|Star/i)
    })
  })

  describe("Home page: featured services (3-4 cards)", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
    })

    it("defines at least 3 services", () => {
      // Count ServiceCard usages or service data array entries
      const serviceMatches =
        (pageContent.match(/ServiceCard|service.*title|title.*service/gi) || []).length
      const dataMatches =
        (pageContent.match(/\{.*title|title:/gi) || []).length
      expect(serviceMatches + dataMatches).toBeGreaterThanOrEqual(3)
    })
  })

  describe("Home page: reviews (2-3 testimonials)", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
    })

    it("defines at least 2 reviews", () => {
      const reviewMatches =
        (pageContent.match(/ReviewCard|review.*name|name.*review/gi) || []).length
      const dataMatches =
        (pageContent.match(/name:|"name"/gi) || []).length
      expect(reviewMatches + dataMatches).toBeGreaterThanOrEqual(2)
    })
  })

  describe("Home page: gallery section", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
    })

    it("gallery section has a grid layout", () => {
      expect(pageContent).toMatch(/grid|Gallery/i)
    })

    it("gallery contains image references", () => {
      expect(pageContent).toMatch(/img|Image|src.*jpg|src.*png|src.*webp|placeholder/i)
    })
  })

  describe("Responsive design", () => {
    it("home page uses responsive Tailwind breakpoints", () => {
      const pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })

    it("HeroSection is responsive", () => {
      const heroContent = fs.readFileSync(
        path.join(root, "src/components/shared/HeroSection.tsx"),
        "utf-8"
      )
      expect(heroContent).toMatch(/md:|lg:|sm:/i)
    })
  })

  describe("Medical aesthetic (§13)", () => {
    it("home page uses blue primary palette", () => {
      const pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
      expect(pageContent).toMatch(/primary|blue|medical/i)
    })

    it("ServiceCard uses card or soft neutral styling", () => {
      const serviceCardContent = fs.readFileSync(
        path.join(root, "src/components/shared/ServiceCard.tsx"),
        "utf-8"
      )
      expect(serviceCardContent).toMatch(/bg-|muted|foreground|border|card/i)
    })
  })
})
