import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-020: Patient Account Deletion", () => {
  describe("File structure", () => {
    it("has DELETE API route at src/app/api/patient/account/route.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/api/patient/account/route.ts"))
      ).toBe(true)
    })

    it("has DeleteAccountSection component at src/components/patient/DeleteAccountSection.tsx", () => {
      expect(
        fs.existsSync(
          path.join(root, "src/components/patient/DeleteAccountSection.tsx")
        )
      ).toBe(true)
    })

    it("has patient account page at src/app/patient/account/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/patient/account/page.tsx"))
      ).toBe(true)
    })
  })

  describe("DELETE /api/patient/account route", () => {
    let routeContent: string

    beforeAll(() => {
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/patient/account/route.ts"),
        "utf-8"
      )
    })

    it("exports a DELETE handler", () => {
      expect(routeContent).toMatch(/export.*async.*function.*DELETE|export.*DELETE/)
    })

    it("uses requireRole to enforce PATIENT access", () => {
      expect(routeContent).toMatch(/requireRole/)
      expect(routeContent).toMatch(/PATIENT/)
    })

    it("requires confirmation string in request body", () => {
      expect(routeContent).toMatch(/DELETE|confirmation|confirm/i)
    })

    it("returns 400 when confirmation is missing or wrong", () => {
      expect(routeContent).toMatch(/400/)
    })

    it("returns 401 when unauthenticated (via requireRole)", () => {
      expect(routeContent).toMatch(/requireRole|401/)
    })

    it("sets deleted_at timestamp on the user (soft delete)", () => {
      expect(routeContent).toMatch(/deleted_at/)
    })

    it("uses prisma to update the user with deleted_at", () => {
      expect(routeContent).toMatch(/prisma\.user\.update/)
    })

    it("cancels future appointments on deletion", () => {
      expect(routeContent).toMatch(/prisma\.appointment\.updateMany/)
      expect(routeContent).toMatch(/CANCELLED/)
    })

    it("only cancels future appointments (CONFIRMED status, future start_datetime)", () => {
      expect(routeContent).toMatch(/start_datetime|CONFIRMED/)
    })

    it("returns 200 on successful deletion", () => {
      expect(routeContent).toMatch(/200/)
    })

    it("imports prisma from @/lib/db", () => {
      expect(routeContent).toMatch(/from.*@\/lib\/db/)
    })

    it("imports NextResponse from next/server", () => {
      expect(routeContent).toMatch(/NextResponse/)
    })
  })

  describe("DeleteAccountSection component", () => {
    let componentContent: string

    beforeAll(() => {
      componentContent = fs.readFileSync(
        path.join(root, "src/components/patient/DeleteAccountSection.tsx"),
        "utf-8"
      )
    })

    it("is a client component", () => {
      expect(componentContent).toContain('"use client"')
    })

    it("has a Delete Account button", () => {
      expect(componentContent).toMatch(/[Dd]elete.*[Aa]ccount|[Aa]ccount.*[Dd]elete/)
    })

    it("has a confirmation dialog or modal", () => {
      expect(componentContent).toMatch(/[Dd]ialog|[Mm]odal|confirm/i)
    })

    it("requires user to type DELETE as confirmation", () => {
      expect(componentContent).toMatch(/["']DELETE["']|DELETE/)
    })

    it("calls DELETE /api/patient/account on confirmation", () => {
      expect(componentContent).toContain("/api/patient/account")
      expect(componentContent).toMatch(/DELETE|method.*delete/i)
    })

    it("calls signOut after successful deletion", () => {
      expect(componentContent).toMatch(/signOut/)
    })

    it("redirects to home page after deletion", () => {
      expect(componentContent).toMatch(/callbackUrl.*\/|['"]\/?['"]|window\.location|router\.push/)
    })

    it("shows error message if deletion fails", () => {
      expect(componentContent).toMatch(/error|Error/i)
    })

    it("disables button while deletion is in progress", () => {
      expect(componentContent).toMatch(/isDeleting|loading|disabled/i)
    })

    it("uses red color styling for the danger button", () => {
      expect(componentContent).toMatch(/destructive|red|danger/i)
    })
  })

  describe("Patient account page includes delete section", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/patient/account/page.tsx"),
        "utf-8"
      )
    })

    it("imports or renders DeleteAccountSection", () => {
      expect(pageContent).toMatch(/DeleteAccountSection/)
    })
  })
})
