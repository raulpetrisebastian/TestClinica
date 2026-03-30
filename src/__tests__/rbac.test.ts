import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-004: RBAC Middleware", () => {
  describe("File structure", () => {
    it("has middleware.ts at project root (src/middleware.ts)", () => {
      expect(fs.existsSync(path.join(root, "src/middleware.ts"))).toBe(true)
    })

    it("has RBAC helper at src/lib/rbac/index.ts", () => {
      expect(fs.existsSync(path.join(root, "src/lib/rbac/index.ts"))).toBe(true)
    })
  })

  describe("Middleware configuration", () => {
    let middlewareContent: string

    beforeAll(() => {
      middlewareContent = fs.readFileSync(
        path.join(root, "src/middleware.ts"),
        "utf-8"
      )
    })

    it("imports from next-auth/jwt for token verification", () => {
      expect(middlewareContent).toContain("next-auth/jwt")
    })

    it("exports a config with matcher for protected routes", () => {
      expect(middlewareContent).toContain("export const config")
      expect(middlewareContent).toContain("matcher")
    })

    it("matches /patient routes", () => {
      expect(middlewareContent).toContain("/patient")
    })

    it("matches /doctor routes", () => {
      expect(middlewareContent).toContain("/doctor")
    })

    it("matches /admin routes", () => {
      expect(middlewareContent).toContain("/admin")
    })

    it("redirects unauthenticated users to /login", () => {
      expect(middlewareContent).toContain("/login")
    })

    it("checks user role against route requirements", () => {
      expect(middlewareContent).toContain("PATIENT")
      expect(middlewareContent).toContain("DOCTOR")
      expect(middlewareContent).toContain("ADMIN")
    })

    it("redirects unauthorized users to / (home)", () => {
      // Should redirect to home when user has wrong role
      expect(middlewareContent).toMatch(/redirect.*\//s)
    })
  })

  describe("RBAC helper for API routes", () => {
    let rbacContent: string

    beforeAll(() => {
      rbacContent = fs.readFileSync(
        path.join(root, "src/lib/rbac/index.ts"),
        "utf-8"
      )
    })

    it("exports a requireRole function", () => {
      expect(rbacContent).toContain("requireRole")
    })

    it("uses getServerAuthSession for server-side checks", () => {
      expect(rbacContent).toMatch(/getServerAuthSession|getServerSession/)
    })

    it("checks session.user.role", () => {
      expect(rbacContent).toContain("role")
    })

    it("handles unauthenticated case (no session)", () => {
      expect(rbacContent).toMatch(/!session|session\s*===\s*null|unauthorized|Unauthorized|401/)
    })

    it("handles unauthorized case (wrong role)", () => {
      expect(rbacContent).toMatch(/forbidden|Forbidden|403/)
    })

    it("exports ROUTE_ROLE_MAP or role mapping config", () => {
      expect(rbacContent).toMatch(/ROUTE_ROLE_MAP|roleMap|routeRoles|PROTECTED_ROUTES/)
    })
  })

  describe("RBAC helper logic", () => {
    let rbacModule: Record<string, unknown>

    beforeAll(async () => {
      // We can import the role mapping directly
      rbacModule = await import("@/lib/rbac")
    })

    it("exports PROTECTED_ROUTES mapping", () => {
      expect(rbacModule.PROTECTED_ROUTES).toBeDefined()
      const routes = rbacModule.PROTECTED_ROUTES as Record<string, string>
      expect(routes["/patient"]).toBe("PATIENT")
      expect(routes["/doctor"]).toBe("DOCTOR")
      expect(routes["/admin"]).toBe("ADMIN")
    })
  })
})
