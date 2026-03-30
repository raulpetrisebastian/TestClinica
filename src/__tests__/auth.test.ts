import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-003: NextAuth Setup", () => {
  describe("File structure", () => {
    it("has auth config at src/lib/auth/config.ts", () => {
      expect(fs.existsSync(path.join(root, "src/lib/auth/config.ts"))).toBe(true)
    })

    it("has auth helpers at src/lib/auth/helpers.ts", () => {
      expect(fs.existsSync(path.join(root, "src/lib/auth/helpers.ts"))).toBe(true)
    })

    it("has NextAuth route handler at src/app/api/auth/[...nextauth]/route.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/api/auth/[...nextauth]/route.ts"))
      ).toBe(true)
    })

    it("has login page at src/app/(auth)/login/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(auth)/login/page.tsx"))
      ).toBe(true)
    })
  })

  describe("Auth config", () => {
    let configContent: string

    beforeAll(() => {
      configContent = fs.readFileSync(
        path.join(root, "src/lib/auth/config.ts"),
        "utf-8"
      )
    })

    it("uses CredentialsProvider", () => {
      expect(configContent).toContain("CredentialsProvider")
    })

    it("uses jwt session strategy", () => {
      expect(configContent).toContain('strategy: "jwt"')
    })

    it("references bcrypt for password comparison", () => {
      expect(configContent).toContain("bcryptjs")
    })

    it("checks for soft-deleted users (deleted_at)", () => {
      expect(configContent).toContain("deleted_at")
    })

    it("has jwt callback that includes id and role", () => {
      expect(configContent).toMatch(/jwt.*callback|callbacks.*jwt/s)
      expect(configContent).toContain("token.id")
      expect(configContent).toContain("token.role")
    })

    it("has session callback that exposes id and role", () => {
      expect(configContent).toMatch(/session.*callback|callbacks.*session/s)
      expect(configContent).toContain("session.user.id")
      expect(configContent).toContain("session.user.role")
    })

    it("configures login page path", () => {
      expect(configContent).toContain("/login")
    })
  })

  describe("Route handler", () => {
    let routeContent: string

    beforeAll(() => {
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/auth/[...nextauth]/route.ts"),
        "utf-8"
      )
    })

    it("exports GET and POST handlers", () => {
      expect(routeContent).toContain("GET")
      expect(routeContent).toContain("POST")
    })

    it("uses the shared auth config", () => {
      expect(routeContent).toMatch(/authOptions|authConfig/)
    })
  })

  describe("Auth helpers", () => {
    let helpersContent: string

    beforeAll(() => {
      helpersContent = fs.readFileSync(
        path.join(root, "src/lib/auth/helpers.ts"),
        "utf-8"
      )
    })

    it("exports getServerAuthSession function", () => {
      expect(helpersContent).toContain("getServerAuthSession")
    })

    it("uses getServerSession from next-auth", () => {
      expect(helpersContent).toContain("getServerSession")
    })
  })

  describe("Authorize logic unit tests", () => {
    let hashPassword: (password: string) => Promise<string>
    let verifyPassword: (password: string, hash: string) => Promise<boolean>

    beforeAll(async () => {
      const bcrypt = await import("bcryptjs")
      hashPassword = async (pw: string) => bcrypt.hash(pw, 10)
      verifyPassword = async (pw: string, hash: string) => bcrypt.compare(pw, hash)
    })

    it("bcrypt hashes and verifies passwords correctly", async () => {
      const hash = await hashPassword("SecurePass123!")
      expect(hash).not.toBe("SecurePass123!")
      expect(await verifyPassword("SecurePass123!", hash)).toBe(true)
      expect(await verifyPassword("WrongPass", hash)).toBe(false)
    })
  })

  describe("Type augmentation", () => {
    it("has next-auth type augmentation file", () => {
      const typesPath = path.join(root, "src/types/next-auth.d.ts")
      expect(fs.existsSync(typesPath)).toBe(true)

      const content = fs.readFileSync(typesPath, "utf-8")
      expect(content).toContain("next-auth")
      expect(content).toContain("role")
      expect(content).toContain("id")
    })
  })

  describe("Login page", () => {
    let loginContent: string

    beforeAll(() => {
      loginContent = fs.readFileSync(
        path.join(root, "src/app/(auth)/login/page.tsx"),
        "utf-8"
      )
    })

    it("has email input", () => {
      expect(loginContent).toMatch(/email/i)
      expect(loginContent).toMatch(/type=["']email["']|type="email"/)
    })

    it("has password input", () => {
      expect(loginContent).toMatch(/password/i)
      expect(loginContent).toMatch(/type=["']password["']|type="password"/)
    })

    it("uses signIn from next-auth", () => {
      expect(loginContent).toContain("signIn")
    })

    it("is a client component", () => {
      expect(loginContent).toContain('"use client"')
    })
  })

  describe("Environment variables", () => {
    it(".env.example includes NEXTAUTH_SECRET and NEXTAUTH_URL", () => {
      const envExample = fs.readFileSync(
        path.join(root, ".env.example"),
        "utf-8"
      )
      expect(envExample).toContain("NEXTAUTH_SECRET")
      expect(envExample).toContain("NEXTAUTH_URL")
    })
  })
})
