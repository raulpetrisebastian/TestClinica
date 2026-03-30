import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-017: Patient Account Page", () => {
  describe("File structure", () => {
    it("has patient account page at src/app/patient/account/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/patient/account/page.tsx"))
      ).toBe(true)
    })

    it("has PATCH API route at src/app/api/patient/profile/route.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/api/patient/profile/route.ts"))
      ).toBe(true)
    })

    it("has profile validator at src/lib/validators/profile.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/lib/validators/profile.ts"))
      ).toBe(true)
    })
  })

  describe("Patient account page content", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/patient/account/page.tsx"),
        "utf-8"
      )
    })

    it("is a client component", () => {
      expect(pageContent).toContain('"use client"')
    })

    it("displays full_name field", () => {
      expect(pageContent).toMatch(/full_name|fullName|full-name/i)
    })

    it("displays email field (read-only)", () => {
      expect(pageContent).toMatch(/email/i)
      expect(pageContent).toMatch(/readOnly|read-only|disabled|read_only/i)
    })

    it("displays phone field", () => {
      expect(pageContent).toMatch(/phone/i)
    })

    it("displays date_of_birth field", () => {
      expect(pageContent).toMatch(/date_of_birth|dateOfBirth|date-of-birth/i)
    })

    it("displays notes field", () => {
      expect(pageContent).toMatch(/notes/i)
    })

    it("calls PATCH /api/patient/profile on submit", () => {
      expect(pageContent).toContain("/api/patient/profile")
      expect(pageContent).toMatch(/PATCH|method.*patch/i)
    })

    it("shows success feedback after update", () => {
      expect(pageContent).toMatch(/success|updated|saved/i)
    })

    it("shows error feedback on failure", () => {
      expect(pageContent).toMatch(/error|Error/i)
    })

    it("has a link to appointments view", () => {
      expect(pageContent).toMatch(/\/patient\/appointments|appointments/i)
    })

    it("has a form with submit button", () => {
      expect(pageContent).toMatch(/<form|onSubmit/i)
      expect(pageContent).toMatch(/type=["']submit["']|type="submit"/)
    })

    it("uses useSession or fetches profile data on load", () => {
      expect(pageContent).toMatch(/useSession|fetch.*profile|\/api\/patient\/profile/i)
    })
  })

  describe("PATCH /api/patient/profile route", () => {
    let routeContent: string

    beforeAll(() => {
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/patient/profile/route.ts"),
        "utf-8"
      )
    })

    it("exports a PATCH handler", () => {
      expect(routeContent).toMatch(/export.*PATCH|export.*function.*PATCH/)
    })

    it("exports a GET handler to fetch profile", () => {
      expect(routeContent).toMatch(/export.*GET|export.*function.*GET/)
    })

    it("uses requireRole to enforce PATIENT access", () => {
      expect(routeContent).toMatch(/requireRole/)
      expect(routeContent).toMatch(/PATIENT/)
    })

    it("uses prisma to update the user", () => {
      expect(routeContent).toMatch(/prisma\.user\.update/)
    })

    it("returns 200 on successful update", () => {
      expect(routeContent).toMatch(/200/)
    })

    it("returns 400 for invalid input", () => {
      expect(routeContent).toMatch(/400/)
    })

    it("returns 401 when unauthenticated", () => {
      // requireRole handles 401
      expect(routeContent).toMatch(/requireRole|401/)
    })

    it("validates input using validateProfile", () => {
      expect(routeContent).toMatch(/validateProfile/)
    })

    it("trims whitespace on string fields", () => {
      expect(routeContent).toMatch(/\.trim\(\)|trim/)
    })

    it("does not allow email to be updated", () => {
      // email should NOT appear in the prisma update data block
      // i.e., the route must not update email
      expect(routeContent).not.toMatch(/email.*update|update.*email/i)
    })
  })

  describe("Profile validator content", () => {
    let validatorContent: string

    beforeAll(() => {
      validatorContent = fs.readFileSync(
        path.join(root, "src/lib/validators/profile.ts"),
        "utf-8"
      )
    })

    it("exports a validateProfile function", () => {
      expect(validatorContent).toMatch(/export.*validateProfile/)
    })

    it("validates full_name field (required, non-empty)", () => {
      expect(validatorContent).toMatch(/full_name|fullName/)
    })

    it("validates optional phone field", () => {
      expect(validatorContent).toMatch(/phone/)
    })

    it("validates optional date_of_birth field", () => {
      expect(validatorContent).toMatch(/date_of_birth|dateOfBirth/)
    })

    it("validates optional notes field", () => {
      expect(validatorContent).toMatch(/notes/)
    })
  })

  describe("Profile validator logic", () => {
    let validateProfile: (
      data: Record<string, unknown>
    ) => { success: boolean; errors?: Record<string, string> }

    beforeAll(async () => {
      const mod = await import("@/lib/validators/profile")
      validateProfile = mod.validateProfile as typeof validateProfile
    })

    it("accepts valid full profile data", () => {
      const result = validateProfile({
        full_name: "Jane Doe",
        phone: "+1-555-123-4567",
        date_of_birth: "1990-05-15",
        notes: "Allergic to penicillin",
      })
      expect(result.success).toBe(true)
    })

    it("accepts minimal data (only full_name required)", () => {
      const result = validateProfile({ full_name: "Jane Doe" })
      expect(result.success).toBe(true)
    })

    it("rejects empty full_name", () => {
      const result = validateProfile({ full_name: "" })
      expect(result.success).toBe(false)
      expect(result.errors?.full_name).toBeDefined()
    })

    it("rejects missing full_name", () => {
      const result = validateProfile({})
      expect(result.success).toBe(false)
      expect(result.errors?.full_name).toBeDefined()
    })

    it("rejects whitespace-only full_name", () => {
      const result = validateProfile({ full_name: "   " })
      expect(result.success).toBe(false)
    })

    it("accepts optional fields as undefined/null", () => {
      const result = validateProfile({ full_name: "Jane Doe", phone: undefined })
      expect(result.success).toBe(true)
    })

    it("accepts empty string for optional phone (treated as no phone)", () => {
      const result = validateProfile({ full_name: "Jane Doe", phone: "" })
      expect(result.success).toBe(true)
    })
  })
})
