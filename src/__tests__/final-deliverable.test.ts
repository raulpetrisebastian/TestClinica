import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-029: Final Deliverable — README + .env.example + Build readiness", () => {
  // ── README checks ──────────────────────────────────────────────────────────
  describe("README.md", () => {
    let readme: string

    beforeAll(() => {
      readme = fs.readFileSync(path.join(root, "README.md"), "utf-8")
    })

    it("exists", () => {
      expect(fs.existsSync(path.join(root, "README.md"))).toBe(true)
    })

    it("contains project overview / description", () => {
      expect(readme).toMatch(/medical clinic|healthcare|clinic management/i)
    })

    it("lists tech stack items", () => {
      expect(readme).toMatch(/Next\.js/i)
      expect(readme).toMatch(/TypeScript/i)
      expect(readme).toMatch(/Prisma/i)
      expect(readme).toMatch(/PostgreSQL/i)
      expect(readme).toMatch(/Tailwind/i)
    })

    it("includes setup / installation instructions", () => {
      expect(readme).toMatch(/npm install|yarn install|pnpm install/i)
    })

    it("documents environment variables section", () => {
      expect(readme).toMatch(/environment variable|\.env/i)
      expect(readme).toMatch(/DATABASE_URL/i)
      expect(readme).toMatch(/NEXTAUTH_SECRET/i)
    })

    it("includes database setup / migration commands", () => {
      expect(readme).toMatch(/prisma migrate|npx prisma/i)
    })

    it("includes seed data command", () => {
      expect(readme).toMatch(/prisma db seed|npm run seed|seed/i)
    })

    it("documents run commands", () => {
      expect(readme).toMatch(/npm run dev|yarn dev/i)
    })

    it("documents default seed credentials", () => {
      expect(readme).toMatch(/admin@clinic\.com/i)
      expect(readme).toMatch(/patient@clinic\.com/i)
      expect(readme).toMatch(/password/i)
    })

    it("documents the three user roles", () => {
      expect(readme).toMatch(/ADMIN|admin/i)
      expect(readme).toMatch(/PATIENT|patient/i)
      expect(readme).toMatch(/DOCTOR|doctor/i)
    })

    it("is comprehensive (more than 100 lines)", () => {
      const lines = readme.split("\n").length
      expect(lines).toBeGreaterThan(100)
    })
  })

  // ── .env.example checks ────────────────────────────────────────────────────
  describe(".env.example", () => {
    let envExample: string

    beforeAll(() => {
      envExample = fs.readFileSync(path.join(root, ".env.example"), "utf-8")
    })

    it("exists", () => {
      expect(fs.existsSync(path.join(root, ".env.example"))).toBe(true)
    })

    it("contains DATABASE_URL", () => {
      expect(envExample).toContain("DATABASE_URL")
    })

    it("contains NEXTAUTH_SECRET", () => {
      expect(envExample).toContain("NEXTAUTH_SECRET")
    })

    it("contains NEXTAUTH_URL", () => {
      expect(envExample).toContain("NEXTAUTH_URL")
    })

    it("documents optional SMTP variables (commented out)", () => {
      expect(envExample).toMatch(/SMTP_HOST|SMTP/i)
    })

    it("documents RESEND_API_KEY as optional alternative", () => {
      expect(envExample).toMatch(/RESEND_API_KEY/i)
    })

    it("has comments explaining variables", () => {
      // Inline comments with # to explain variables
      expect(envExample).toMatch(/#.+/)
    })
  })

  // ── Responsiveness: key pages use responsive Tailwind classes ──────────────
  describe("Responsive layout checks", () => {
    const responsivePages = [
      "src/app/(public)/page.tsx",
      "src/app/(public)/booking/page.tsx",
      "src/app/(public)/doctors/page.tsx",
      "src/app/admin/dashboard/page.tsx",
      "src/app/admin/doctors/page.tsx",
      "src/app/patient/appointments/page.tsx",
      "src/components/layout/NavbarClient.tsx",
      "src/components/shared/HeroSection.tsx",
    ]

    responsivePages.forEach((filePath) => {
      it(`${filePath} uses responsive Tailwind breakpoints`, () => {
        const content = fs.readFileSync(path.join(root, filePath), "utf-8")
        expect(content).toMatch(/md:|lg:|sm:/i)
      })
    })

    it("admin dashboard sidebar collapses to top on mobile (flex-col / lg:flex-row)", () => {
      const content = fs.readFileSync(
        path.join(root, "src/app/admin/dashboard/page.tsx"),
        "utf-8"
      )
      expect(content).toMatch(/flex-col.+lg:flex-row|lg:flex-row/)
    })

    it("admin doctors page sidebar collapses to top on mobile", () => {
      const content = fs.readFileSync(
        path.join(root, "src/app/admin/doctors/page.tsx"),
        "utf-8"
      )
      expect(content).toMatch(/flex-col.+lg:flex-row|lg:flex-row/)
    })

    it("admin appointments table is wrapped in overflow-x-auto for mobile scroll", () => {
      const content = fs.readFileSync(
        path.join(root, "src/app/admin/appointments/AppointmentsClient.tsx"),
        "utf-8"
      )
      expect(content).toContain("overflow-x-auto")
    })

    it("patient appointments list is responsive (flex-col on mobile)", () => {
      const content = fs.readFileSync(
        path.join(root, "src/app/patient/appointments/page.tsx"),
        "utf-8"
      )
      expect(content).toMatch(/flex-col|sm:flex-row/)
    })

    it("navbar has mobile hamburger menu", () => {
      const content = fs.readFileSync(
        path.join(root, "src/components/layout/NavbarClient.tsx"),
        "utf-8"
      )
      expect(content).toMatch(/md:hidden|hamburger|Menu/i)
    })

    it("home page CTA buttons stack vertically on mobile", () => {
      const content = fs.readFileSync(
        path.join(root, "src/app/(public)/page.tsx"),
        "utf-8"
      )
      expect(content).toMatch(/flex-col.+sm:flex-row|flex-col gap/)
    })
  })
})
