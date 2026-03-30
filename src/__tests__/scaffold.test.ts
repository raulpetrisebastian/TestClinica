import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

describe("MRW-001: Project Scaffold", () => {
  it("has package.json with correct name", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf-8"))
    expect(pkg.name).toBe("medical-clinic")
    expect(pkg.dependencies.next).toBeDefined()
    expect(pkg.dependencies.react).toBeDefined()
  })

  it("has TypeScript config with strict mode", () => {
    const tsconfig = JSON.parse(fs.readFileSync(path.join(root, "tsconfig.json"), "utf-8"))
    expect(tsconfig.compilerOptions.strict).toBe(true)
    expect(tsconfig.compilerOptions.paths["@/*"]).toEqual(["./src/*"])
  })

  it("has Tailwind config", () => {
    expect(fs.existsSync(path.join(root, "tailwind.config.ts"))).toBe(true)
  })

  it("has shadcn/ui components.json", () => {
    const config = JSON.parse(fs.readFileSync(path.join(root, "components.json"), "utf-8"))
    expect(config.tsx).toBe(true)
    expect(config.rsc).toBe(true)
  })

  it("has Button component from shadcn/ui", () => {
    expect(fs.existsSync(path.join(root, "src/components/ui/button.tsx"))).toBe(true)
  })

  it("has cn utility", () => {
    const utils = fs.readFileSync(path.join(root, "src/lib/utils.ts"), "utf-8")
    expect(utils).toContain("export function cn")
  })

  it("has Prisma schema with PostgreSQL", () => {
    const schema = fs.readFileSync(path.join(root, "prisma/schema.prisma"), "utf-8")
    expect(schema).toContain('provider = "postgresql"')
  })

  it("has .env.example with required variables", () => {
    const env = fs.readFileSync(path.join(root, ".env.example"), "utf-8")
    expect(env).toContain("DATABASE_URL")
    expect(env).toContain("NEXTAUTH_SECRET")
  })

  it("has .gitignore with node_modules, .next, .env", () => {
    const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf-8")
    expect(gitignore).toContain("node_modules")
    expect(gitignore).toContain(".next")
    expect(gitignore).toContain(".env")
  })

  const expectedDirs = [
    "src/app/(public)",
    "src/app/(auth)",
    "src/app/patient",
    "src/app/doctor",
    "src/app/admin",
    "src/app/api",
    "src/components/layout",
    "src/components/forms",
    "src/components/doctors",
    "src/components/booking",
    "src/components/shared",
    "src/components/ui",
    "src/lib/auth",
    "src/lib/db",
    "src/lib/email",
    "src/lib/rbac",
    "src/lib/availability",
    "src/lib/validators",
    "src/types",
    "src/hooks",
    "prisma",
  ]

  expectedDirs.forEach((dir) => {
    it(`has directory: ${dir}`, () => {
      expect(fs.existsSync(path.join(root, dir))).toBe(true)
    })
  })
})
