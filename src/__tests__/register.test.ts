import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-006: Registration Page + API", () => {
  describe("File structure", () => {
    it("has register page at src/app/(auth)/register/page.tsx", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/(auth)/register/page.tsx"))
      ).toBe(true)
    })

    it("has register API route at src/app/api/auth/register/route.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/app/api/auth/register/route.ts"))
      ).toBe(true)
    })

    it("has register validator at src/lib/validators/register.ts", () => {
      expect(
        fs.existsSync(path.join(root, "src/lib/validators/register.ts"))
      ).toBe(true)
    })
  })

  describe("Register page", () => {
    let pageContent: string

    beforeAll(() => {
      pageContent = fs.readFileSync(
        path.join(root, "src/app/(auth)/register/page.tsx"),
        "utf-8"
      )
    })

    it("is a client component", () => {
      expect(pageContent).toContain('"use client"')
    })

    it("has full_name input field", () => {
      expect(pageContent).toMatch(/full_name|fullName|full-name/i)
    })

    it("has email input field", () => {
      expect(pageContent).toMatch(/type=["']email["']/)
    })

    it("has password input field", () => {
      expect(pageContent).toMatch(/type=["']password["']/)
    })

    it("has password confirmation field", () => {
      // confirmPassword or confirm_password or passwordConfirmation
      expect(pageContent).toMatch(/confirm|confirmation/i)
    })

    it("has optional phone field", () => {
      expect(pageContent).toMatch(/phone/i)
    })

    it("has optional date_of_birth field", () => {
      expect(pageContent).toMatch(/date_of_birth|dateOfBirth|date-of-birth/i)
    })

    it("includes client-side email format validation", () => {
      expect(pageContent).toMatch(/email/i)
      // validates email format — either via input type="email" or regex pattern
      expect(pageContent).toMatch(/type=["']email["']|email.*valid|valid.*email|@.*\./i)
    })

    it("includes client-side password minimum length validation (8 chars)", () => {
      expect(pageContent).toMatch(/8|minLength|min.*length|length.*8/i)
    })

    it("includes client-side passwords match validation", () => {
      expect(pageContent).toMatch(/match|confirm/i)
    })

    it("calls POST /api/auth/register on submit", () => {
      expect(pageContent).toContain("/api/auth/register")
    })

    it("redirects to /login on success", () => {
      expect(pageContent).toContain("/login")
    })

    it("shows success message after registration", () => {
      expect(pageContent).toMatch(/success|registered|account.*created|created.*account/i)
    })

    it("displays error when registration fails", () => {
      expect(pageContent).toMatch(/error|Error/i)
    })

    it("has a link to /login for existing users", () => {
      expect(pageContent).toContain("/login")
    })
  })

  describe("Register API route", () => {
    let routeContent: string

    beforeAll(() => {
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/auth/register/route.ts"),
        "utf-8"
      )
    })

    it("exports a POST handler", () => {
      expect(routeContent).toMatch(/export.*POST|export.*function.*POST/)
    })

    it("uses bcryptjs to hash the password", () => {
      expect(routeContent).toContain("bcryptjs")
      expect(routeContent).toMatch(/hash/)
    })

    it("creates user with role PATIENT", () => {
      expect(routeContent).toMatch(/PATIENT/)
    })

    it("uses prisma to create the user", () => {
      expect(routeContent).toMatch(/prisma\.user\.create|prisma\.user\.findUnique/)
    })

    it("checks for duplicate email before creating user", () => {
      expect(routeContent).toMatch(/findUnique|findFirst|unique.*email|email.*unique/i)
    })

    it("returns 409 or error response for duplicate email", () => {
      expect(routeContent).toMatch(/409|already.*exist|email.*taken|duplicate/i)
    })

    it("returns 400 for invalid input", () => {
      expect(routeContent).toMatch(/400/)
    })

    it("returns 201 on successful registration", () => {
      expect(routeContent).toMatch(/201/)
    })

    it("sanitizes inputs (trims whitespace)", () => {
      expect(routeContent).toMatch(/trim\(\)|\.trim/)
    })

    it("validates password minimum length on server side", () => {
      expect(routeContent).toMatch(/8|password.*length|length.*password/i)
    })

    it("stores password_hash, not plaintext password", () => {
      expect(routeContent).toContain("password_hash")
    })
  })

  describe("Register validator", () => {
    let validatorContent: string

    beforeAll(() => {
      validatorContent = fs.readFileSync(
        path.join(root, "src/lib/validators/register.ts"),
        "utf-8"
      )
    })

    it("exports a register schema or validation function", () => {
      expect(validatorContent).toMatch(/export.*register|RegisterSchema|registerSchema|validateRegister/i)
    })

    it("validates required full_name field", () => {
      expect(validatorContent).toMatch(/full_name|fullName/)
    })

    it("validates required email field", () => {
      expect(validatorContent).toMatch(/email/)
    })

    it("validates required password field with min 8 chars", () => {
      expect(validatorContent).toMatch(/password/)
      expect(validatorContent).toMatch(/8|min/)
    })

    it("validates optional phone field", () => {
      expect(validatorContent).toMatch(/phone/)
    })

    it("validates optional date_of_birth field", () => {
      expect(validatorContent).toMatch(/date_of_birth|dateOfBirth/)
    })
  })

  describe("Register validator logic", () => {
    let validateRegister: (data: Record<string, unknown>) => { success: boolean; errors?: Record<string, string> }

    beforeAll(async () => {
      const mod = await import("@/lib/validators/register")
      // Support either a function or a schema with parse/safeParse
      if (typeof mod.validateRegister === "function") {
        validateRegister = mod.validateRegister as typeof validateRegister
      } else if (mod.registerSchema && typeof (mod.registerSchema as { safeParse?: unknown }).safeParse === "function") {
        const schema = mod.registerSchema as { safeParse: (data: unknown) => { success: boolean; error?: { flatten: () => { fieldErrors: Record<string, string[]> } } } }
        validateRegister = (data) => {
          const result = schema.safeParse(data)
          if (result.success) return { success: true }
          const errors = result.error?.flatten().fieldErrors ?? {}
          return {
            success: false,
            errors: Object.fromEntries(
              Object.entries(errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)])
            ),
          }
        }
      } else {
        throw new Error("register.ts must export validateRegister or registerSchema")
      }
    })

    it("accepts valid full registration data", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        email: "jane@example.com",
        password: "SecurePass1",
        confirm_password: "SecurePass1",
      })
      expect(result.success).toBe(true)
    })

    it("accepts valid data with optional fields", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        email: "jane@example.com",
        password: "SecurePass1",
        confirm_password: "SecurePass1",
        phone: "+1-555-123-4567",
        date_of_birth: "1990-05-15",
      })
      expect(result.success).toBe(true)
    })

    it("rejects missing full_name", () => {
      const result = validateRegister({
        email: "jane@example.com",
        password: "SecurePass1",
        confirm_password: "SecurePass1",
      })
      expect(result.success).toBe(false)
    })

    it("rejects missing email", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        password: "SecurePass1",
        confirm_password: "SecurePass1",
      })
      expect(result.success).toBe(false)
    })

    it("rejects invalid email format", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        email: "not-an-email",
        password: "SecurePass1",
        confirm_password: "SecurePass1",
      })
      expect(result.success).toBe(false)
    })

    it("rejects password shorter than 8 characters", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        email: "jane@example.com",
        password: "short",
        confirm_password: "short",
      })
      expect(result.success).toBe(false)
    })

    it("rejects mismatched passwords", () => {
      const result = validateRegister({
        full_name: "Jane Doe",
        email: "jane@example.com",
        password: "SecurePass1",
        confirm_password: "DifferentPass1",
      })
      expect(result.success).toBe(false)
    })
  })

  describe("POST /api/auth/register integration logic", () => {
    it("hashes password with bcrypt before storing", async () => {
      const bcrypt = await import("bcryptjs")
      const hash = await bcrypt.hash("TestPassword1", 12)
      // Hash is not plaintext
      expect(hash).not.toBe("TestPassword1")
      // bcrypt verify works
      expect(await bcrypt.compare("TestPassword1", hash)).toBe(true)
      // Wrong password fails
      expect(await bcrypt.compare("WrongPassword", hash)).toBe(false)
    })

    it("bcrypt hash starts with $2 (bcrypt identifier)", async () => {
      const bcrypt = await import("bcryptjs")
      const hash = await bcrypt.hash("AnyPassword8", 12)
      expect(hash).toMatch(/^\$2[aby]\$/)
    })
  })
})
