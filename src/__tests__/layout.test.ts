import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-005: Layout Components", () => {
  describe("File structure", () => {
    it("has Navbar component at src/components/layout/Navbar.tsx", () => {
      expect(fs.existsSync(path.join(root, "src/components/layout/Navbar.tsx"))).toBe(true)
    })

    it("has Footer component at src/components/layout/Footer.tsx", () => {
      expect(fs.existsSync(path.join(root, "src/components/layout/Footer.tsx"))).toBe(true)
    })

    it("has NavbarClient component at src/components/layout/NavbarClient.tsx", () => {
      expect(fs.existsSync(path.join(root, "src/components/layout/NavbarClient.tsx"))).toBe(true)
    })
  })

  describe("Navbar component", () => {
    let navbarContent: string

    beforeAll(() => {
      navbarContent = fs.readFileSync(
        path.join(root, "src/components/layout/Navbar.tsx"),
        "utf-8"
      )
    })

    it("displays the clinic name / logo", () => {
      expect(navbarContent).toMatch(/Medical Clinic/i)
    })

    it("includes Home navigation link", () => {
      expect(navbarContent).toMatch(/Home/i)
    })

    it("includes Services navigation link", () => {
      expect(navbarContent).toMatch(/Services/i)
    })

    it("includes Doctors navigation link", () => {
      expect(navbarContent).toMatch(/Doctors/i)
    })

    it("includes Contact navigation link", () => {
      expect(navbarContent).toMatch(/Contact/i)
    })

    it("uses getServerAuthSession for auth-aware rendering", () => {
      expect(navbarContent).toContain("getServerAuthSession")
    })

    it("is a server component (no use client directive)", () => {
      expect(navbarContent).not.toContain('"use client"')
    })
  })

  describe("NavbarClient component (auth-state aware)", () => {
    let clientContent: string

    beforeAll(() => {
      clientContent = fs.readFileSync(
        path.join(root, "src/components/layout/NavbarClient.tsx"),
        "utf-8"
      )
    })

    it("is a client component", () => {
      expect(clientContent).toContain('"use client"')
    })

    it("shows Login button/link when unauthenticated", () => {
      expect(clientContent).toMatch(/Login/i)
    })

    it("shows Register button/link when unauthenticated", () => {
      expect(clientContent).toMatch(/Register/i)
    })

    it("shows user name when authenticated", () => {
      // Session user name is rendered
      expect(clientContent).toMatch(/session|user\.name/i)
    })

    it("provides role-specific dashboard link", () => {
      expect(clientContent).toMatch(/dashboard|patient|doctor|admin/i)
    })

    it("provides logout / sign out action", () => {
      expect(clientContent).toMatch(/signOut|logout|sign.?out/i)
    })

    it("has mobile hamburger menu toggle", () => {
      // Mobile menu state controlled with useState or similar
      expect(clientContent).toMatch(/Menu|hamburger|mobile|useState/i)
    })
  })

  describe("Footer component", () => {
    let footerContent: string

    beforeAll(() => {
      footerContent = fs.readFileSync(
        path.join(root, "src/components/layout/Footer.tsx"),
        "utf-8"
      )
    })

    it("displays the clinic name", () => {
      expect(footerContent).toMatch(/Medical Clinic/i)
    })

    it("includes contact information", () => {
      // Phone, email, or address
      expect(footerContent).toMatch(/contact|phone|email|address|\+1|\@/i)
    })

    it("includes copyright notice", () => {
      expect(footerContent).toMatch(/copyright|©|\(c\)/i)
    })

    it("is a server component (no use client directive)", () => {
      expect(footerContent).not.toContain('"use client"')
    })
  })

  describe("Root layout integration", () => {
    let layoutContent: string

    beforeAll(() => {
      layoutContent = fs.readFileSync(
        path.join(root, "src/app/layout.tsx"),
        "utf-8"
      )
    })

    it("imports and renders Navbar", () => {
      expect(layoutContent).toContain("Navbar")
    })

    it("imports and renders Footer", () => {
      expect(layoutContent).toContain("Footer")
    })

    it("wraps children between Navbar and Footer", () => {
      // children should appear between the Navbar and Footer references
      const navbarPos = layoutContent.indexOf("Navbar")
      const footerPos = layoutContent.lastIndexOf("Footer")
      const childrenPos = layoutContent.indexOf("children")
      expect(navbarPos).toBeGreaterThanOrEqual(0)
      expect(footerPos).toBeGreaterThanOrEqual(0)
      expect(childrenPos).toBeGreaterThan(navbarPos)
      expect(footerPos).toBeGreaterThan(childrenPos)
    })

    it("includes SessionProvider for client-side auth", () => {
      // Layout needs a SessionProvider to allow client components to use useSession
      expect(layoutContent).toMatch(/SessionProvider|Providers/i)
    })
  })

  describe("Visual aesthetics", () => {
    it("Navbar uses primary color (blue palette)", () => {
      const navbarContent = fs.readFileSync(
        path.join(root, "src/components/layout/Navbar.tsx"),
        "utf-8"
      )
      expect(navbarContent).toMatch(/primary|bg-white|border-b|shadow/i)
    })

    it("Footer uses neutral/muted background", () => {
      const footerContent = fs.readFileSync(
        path.join(root, "src/components/layout/Footer.tsx"),
        "utf-8"
      )
      expect(footerContent).toMatch(/bg-|muted|foreground|border/i)
    })
  })
})
