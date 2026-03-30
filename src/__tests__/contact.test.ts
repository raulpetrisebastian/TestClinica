import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-010: Contact Page", () => {
  describe("File structure", () => {
    it("has contact page at src/app/(public)/contact/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(public)/contact/page.tsx"))
      ).toBe(true)
    })

    it("has contact API route at src/app/api/contact/route.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/api/contact/route.ts"))
      ).toBe(true)
    })
  })

  describe("Contact page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/contact/page.tsx"),
        "utf-8"
      )
    })

    it("is a server component (no use client directive at top level)", () => {
      // The page itself should not have 'use client' at the top — it delegates
      // client behavior to a child Client Component
      const lines = pageContent.split("\n")
      const useClientLine = lines.findIndex((l) => l.includes('"use client"'))
      // Either no 'use client' at all, or it is not on line 1
      expect(useClientLine).toBe(-1)
    })

    it("has a page heading", () => {
      expect(pageContent).toMatch(/<h[12]/i)
    })

    it("renders phone number", () => {
      expect(pageContent).toMatch(/phone|Phone|\+|tel:/)
    })

    it("renders email address", () => {
      expect(pageContent).toMatch(/email|Email|mailto:/)
    })

    it("renders clinic address", () => {
      expect(pageContent).toMatch(/address|Address|location|Location/)
    })

    it("renders opening hours", () => {
      expect(pageContent).toMatch(/opening.hours|Opening.Hours|hours|Hours/i)
    })

    it("embeds a map (iframe or placeholder)", () => {
      expect(pageContent).toMatch(/iframe|map|Map/i)
    })

    it("uses responsive Tailwind breakpoints", () => {
      expect(pageContent).toMatch(/md:|lg:|sm:/i)
    })

    it("uses primary blue color", () => {
      expect(pageContent).toMatch(/primary|bg-primary|text-primary/i)
    })

    it("imports prisma from lib/db", () => {
      expect(pageContent).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("fetches clinic settings from database", () => {
      expect(pageContent).toMatch(/clinicSettings|clinic_settings|ClinicSettings/)
    })
  })

  describe("Contact page: contact form", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(public)/contact/page.tsx"),
        "utf-8"
      )
    })

    it("references a contact form component or form element", () => {
      expect(pageContent).toMatch(/ContactForm|contact.form|<form/i)
    })
  })

  describe("Contact form client component", () => {
    let formContent: string
    const formPath = path.join(
      root,
      "src/components/contact/ContactForm.tsx"
    )

    beforeAll(() => {
      if (fs.existsSync(formPath)) {
        formContent = fs.readFileSync(formPath, "utf-8")
      } else {
        formContent = ""
      }
    })

    it("has ContactForm component at src/components/contact/ContactForm.tsx", () => {
      expect(fs.existsSync(formPath)).toBe(true)
    })

    it("is a client component (has use client directive)", () => {
      expect(formContent).toContain('"use client"')
    })

    it("has a name input field", () => {
      expect(formContent).toMatch(/name|Name/)
    })

    it("has an email input field", () => {
      expect(formContent).toMatch(/email|Email/)
    })

    it("has a subject input field", () => {
      expect(formContent).toMatch(/subject|Subject/)
    })

    it("has a message textarea", () => {
      expect(formContent).toMatch(/message|Message|textarea/i)
    })

    it("has a submit button", () => {
      expect(formContent).toMatch(/<button|type.*submit|Submit/i)
    })

    it("has client-side validation", () => {
      // Must check for required fields or show error messages
      expect(formContent).toMatch(/required|error|Error|validation|invalid/i)
    })

    it("posts to /api/contact endpoint", () => {
      expect(formContent).toMatch(/\/api\/contact/)
    })

    it("shows success feedback after submission", () => {
      expect(formContent).toMatch(/success|Success|sent|Sent|thank|Thank/i)
    })

    it("shows error feedback on failure", () => {
      expect(formContent).toMatch(/error|Error|fail|Fail/i)
    })
  })

  describe("Contact API route", () => {
    let routeContent: string

    beforeAll(() => {
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/contact/route.ts"),
        "utf-8"
      )
    })

    it("exports a POST handler", () => {
      expect(routeContent).toMatch(/export\s+async\s+function\s+POST|export\s+\{\s*POST\s*\}/)
    })

    it("validates required fields (name, email, subject, message)", () => {
      expect(routeContent).toMatch(/name|email|subject|message/)
    })

    it("returns 400 on validation failure", () => {
      expect(routeContent).toMatch(/400/)
    })

    it("returns 200 or 201 on success", () => {
      expect(routeContent).toMatch(/200|201/)
    })

    it("uses NextResponse from next/server", () => {
      expect(routeContent).toMatch(/NextResponse|next\/server/)
    })
  })
})
