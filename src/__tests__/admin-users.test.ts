import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const pagePath = path.join(root, "src/app/admin/users/page.tsx")
const apiRoutePath = path.join(root, "src/app/api/admin/users/[id]/route.ts")

describe("MRW-023: Admin User Management", () => {
  describe("File structure", () => {
    it("has admin users page at src/app/admin/users/page.tsx", () => {
      expect(fs.existsSync(pagePath)).toBe(true)
    })

    it("has DELETE API route at src/app/api/admin/users/[id]/route.ts", () => {
      expect(fs.existsSync(apiRoutePath)).toBe(true)
    })
  })

  describe("Page content", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("is a server component (no use client directive)", () => {
      expect(content).not.toContain('"use client"')
    })

    it("is an async function (server-side data fetching)", () => {
      expect(content).toMatch(/async\s+function|export\s+default\s+async/)
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("imports getServerAuthSession for session check", () => {
      expect(content).toMatch(/getServerAuthSession|getServerSession/)
    })

    it("redirects non-ADMIN users (uses redirect)", () => {
      expect(content).toMatch(/redirect\s*\(/)
    })

    it("checks for ADMIN role", () => {
      expect(content).toContain("ADMIN")
    })

    it("fetches users from the database", () => {
      expect(content).toMatch(/prisma\.user\.findMany/)
    })
  })

  describe("User list columns", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("renders user full name", () => {
      expect(content).toMatch(/full_name|[Nn]ame/)
    })

    it("renders user email", () => {
      expect(content).toMatch(/email/)
    })

    it("renders user role", () => {
      expect(content).toMatch(/role/)
    })

    it("renders created_at date", () => {
      expect(content).toMatch(/created_at/)
    })

    it("maps over users to render rows", () => {
      expect(content).toMatch(/users\.map|\.map\s*\(/)
    })
  })

  describe("Search and filter", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("accepts search query from searchParams", () => {
      expect(content).toMatch(/search|query|searchParams/)
    })

    it("filters users by name or email (contains query)", () => {
      expect(content).toMatch(/contains|OR|search/)
    })
  })

  describe("Delete user interaction", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a delete button or client component for deletion", () => {
      expect(content).toMatch(/[Dd]elete|deleteUser|onDelete/)
    })

    it("references the user id for delete action", () => {
      expect(content).toMatch(/user\.id|\.id/)
    })

    it("uses Link component or has navigation links", () => {
      expect(content).toMatch(/import.*Link.*next\/link|from ['"]next\/link['"]/)
    })
  })

  describe("Pagination", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("implements pagination or take limit for large lists", () => {
      expect(content).toMatch(/take|skip|page|limit|[Pp]agination|[Ll]oad.?[Mm]ore/)
    })
  })

  describe("Layout and styling", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a page heading", () => {
      expect(content).toMatch(/<h[12]/)
    })

    it("uses Tailwind classes", () => {
      expect(content).toMatch(/className=/)
    })

    it("has a table or list layout for users", () => {
      expect(content).toMatch(/<table|<ul|<div.*grid/)
    })
  })

  describe("API route: DELETE /api/admin/users/[id]", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(apiRoutePath, "utf-8")
    })

    it("exports a DELETE handler", () => {
      expect(content).toMatch(/export\s+async\s+function\s+DELETE|export\s+\{.*DELETE/)
    })

    it("imports prisma from lib/db", () => {
      expect(content).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("uses requireRole to enforce ADMIN access", () => {
      expect(content).toMatch(/requireRole/)
      expect(content).toMatch(/ADMIN/)
    })

    it("soft-deletes user by setting deleted_at", () => {
      expect(content).toMatch(/deleted_at/)
    })

    it("soft-deletes user via prisma.user.update", () => {
      expect(content).toMatch(/prisma\.user\.update/)
    })

    it("cancels future appointments on user deletion", () => {
      expect(content).toMatch(/appointment|Appointment/)
    })

    it("prevents admin from deleting their own account", () => {
      expect(content).toMatch(/session\.user\.id|own.*account|cannot.*delete/i)
    })

    it("returns 404 when user not found", () => {
      expect(content).toMatch(/404/)
    })

    it("returns 400 when admin tries to delete own account", () => {
      expect(content).toMatch(/400|403/)
    })

    it("returns 200 or success response on deletion", () => {
      expect(content).toMatch(/200|success/)
    })
  })
})
