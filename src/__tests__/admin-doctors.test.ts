/* eslint-disable @typescript-eslint/no-unused-vars */
import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

const listPagePath = path.join(root, "src/app/admin/doctors/page.tsx")
const newPagePath = path.join(root, "src/app/admin/doctors/new/page.tsx")
const editPagePath = path.join(root, "src/app/admin/doctors/[id]/edit/page.tsx")
const postRoutePath = path.join(root, "src/app/api/admin/doctors/route.ts")
const patchRoutePath = path.join(root, "src/app/api/admin/doctors/[id]/route.ts")
const validatorPath = path.join(root, "src/lib/validators/doctor.ts")

// ─── File structure ───────────────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — File structure", () => {
  it("has doctors list page at src/app/admin/doctors/page.tsx", () => {
    expect(fs.existsSync(listPagePath)).toBe(true)
  })

  it("has new doctor page at src/app/admin/doctors/new/page.tsx", () => {
    expect(fs.existsSync(newPagePath)).toBe(true)
  })

  it("has edit doctor page at src/app/admin/doctors/[id]/edit/page.tsx", () => {
    expect(fs.existsSync(editPagePath)).toBe(true)
  })

  it("has POST route at src/app/api/admin/doctors/route.ts", () => {
    expect(fs.existsSync(postRoutePath)).toBe(true)
  })

  it("has PATCH/DELETE route at src/app/api/admin/doctors/[id]/route.ts", () => {
    expect(fs.existsSync(patchRoutePath)).toBe(true)
  })

  it("has doctor validator at src/lib/validators/doctor.ts", () => {
    expect(fs.existsSync(validatorPath)).toBe(true)
  })
})

// ─── Doctors list page ────────────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — List page", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(listPagePath, "utf-8")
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

  it("imports getServerAuthSession for auth check", () => {
    expect(content).toMatch(/getServerAuthSession|getServerSession/)
  })

  it("redirects non-ADMIN users", () => {
    expect(content).toMatch(/redirect\s*\(/)
  })

  it("checks for ADMIN role", () => {
    expect(content).toContain("ADMIN")
  })

  it("fetches all doctors from the database", () => {
    expect(content).toMatch(/prisma\.doctor\.findMany/)
  })

  it("includes specialization in doctor query", () => {
    expect(content).toMatch(/include|specialization/)
  })

  it("renders doctor name in list", () => {
    expect(content).toMatch(/full_name/)
  })

  it("renders specialization name in list", () => {
    expect(content).toMatch(/specialization.*name|name.*specialization/i)
  })

  it("renders doctor status (is_active) in list", () => {
    expect(content).toMatch(/is_active/)
  })

  it("renders consultation price in list", () => {
    expect(content).toMatch(/consultation_price|price/i)
  })

  it("has a link to add a new doctor", () => {
    expect(content).toMatch(/\/admin\/doctors\/new/)
  })

  it("has edit links for each doctor", () => {
    expect(content).toMatch(/\/admin\/doctors.*edit|edit.*doctor/i)
  })

  it("maps over doctors to render rows", () => {
    expect(content).toMatch(/doctors.*\.map|\.map\s*\(/)
  })

  it("uses Link component from next/link", () => {
    expect(content).toMatch(/from ['"]next\/link['"]/)
  })

  it("has a page heading", () => {
    expect(content).toMatch(/<h[12]/)
  })

  it("uses Tailwind grid or table layout", () => {
    expect(content).toMatch(/grid|table/)
  })
})

// ─── New doctor page ──────────────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — New doctor page", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(newPagePath, "utf-8")
  })

  it("is a client component (interactive form)", () => {
    expect(content).toContain('"use client"')
  })

  it("has full_name field", () => {
    expect(content).toMatch(/full_name|fullName/)
  })

  it("has email field", () => {
    expect(content).toMatch(/email/)
  })

  it("has phone field", () => {
    expect(content).toMatch(/phone/)
  })

  it("has specialization_id field (select or dropdown)", () => {
    expect(content).toMatch(/specialization_id|specialization/)
  })

  it("has bio field", () => {
    expect(content).toMatch(/bio/)
  })

  it("has photo_url field", () => {
    expect(content).toMatch(/photo_url|photo/)
  })

  it("has consultation_price field", () => {
    expect(content).toMatch(/consultation_price|price/)
  })

  it("has is_active toggle", () => {
    expect(content).toMatch(/is_active/)
  })

  it("submits to POST /api/admin/doctors", () => {
    expect(content).toContain("/api/admin/doctors")
    expect(content).toMatch(/POST|method.*post/i)
  })

  it("has a form with submit button", () => {
    expect(content).toMatch(/<form|onSubmit/)
    expect(content).toMatch(/type=["']submit["']|type="submit"/)
  })

  it("shows error feedback on failure", () => {
    expect(content).toMatch(/error|Error/)
  })

  it("redirects or navigates on success", () => {
    expect(content).toMatch(/router\.push|redirect|\/admin\/doctors/)
  })
})

// ─── Edit doctor page ─────────────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — Edit doctor page", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(editPagePath, "utf-8")
  })

  it("is a client component (interactive form)", () => {
    expect(content).toContain('"use client"')
  })

  it("fetches doctor data to pre-populate form", () => {
    expect(content).toMatch(/fetch|useEffect|\/api\/admin\/doctors/)
  })

  it("has full_name field", () => {
    expect(content).toMatch(/full_name|fullName/)
  })

  it("has email field", () => {
    expect(content).toMatch(/email/)
  })

  it("has specialization_id field", () => {
    expect(content).toMatch(/specialization_id|specialization/)
  })

  it("has bio field", () => {
    expect(content).toMatch(/bio/)
  })

  it("has photo_url field", () => {
    expect(content).toMatch(/photo_url|photo/)
  })

  it("has consultation_price field", () => {
    expect(content).toMatch(/consultation_price|price/)
  })

  it("has is_active toggle", () => {
    expect(content).toMatch(/is_active/)
  })

  it("submits to PATCH /api/admin/doctors/:id", () => {
    expect(content).toMatch(/\/api\/admin\/doctors/)
    expect(content).toMatch(/PATCH|method.*patch/i)
  })

  it("has a form with submit button", () => {
    expect(content).toMatch(/<form|onSubmit/)
    expect(content).toMatch(/type=["']submit["']|type="submit"/)
  })

  it("shows error feedback on failure", () => {
    expect(content).toMatch(/error|Error/)
  })

  it("navigates back to doctor list on success", () => {
    expect(content).toMatch(/router\.push|\/admin\/doctors/)
  })
})

// ─── POST /api/admin/doctors route ────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — POST route", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(postRoutePath, "utf-8")
  })

  it("exports a POST handler", () => {
    expect(content).toMatch(/export.*POST|export.*function.*POST/)
  })

  it("exports a GET handler to list doctors", () => {
    expect(content).toMatch(/export.*GET|export.*function.*GET/)
  })

  it("uses requireRole to enforce ADMIN access", () => {
    expect(content).toMatch(/requireRole/)
    expect(content).toMatch(/ADMIN/)
  })

  it("uses prisma to create a doctor", () => {
    expect(content).toMatch(/prisma\.doctor\.create/)
  })

  it("uses prisma to list all doctors", () => {
    expect(content).toMatch(/prisma\.doctor\.findMany/)
  })

  it("returns 201 on successful creation", () => {
    expect(content).toMatch(/201/)
  })

  it("returns 400 for invalid input", () => {
    expect(content).toMatch(/400/)
  })

  it("returns 401 when unauthenticated", () => {
    expect(content).toMatch(/requireRole|401/)
  })

  it("validates input using validateDoctor", () => {
    expect(content).toMatch(/validateDoctor/)
  })

  it("creates doctor with full_name field", () => {
    expect(content).toMatch(/full_name/)
  })

  it("creates doctor with specialization_id field", () => {
    expect(content).toMatch(/specialization_id/)
  })

  it("creates doctor with consultation_price field", () => {
    expect(content).toMatch(/consultation_price/)
  })
})

// ─── PATCH/DELETE /api/admin/doctors/[id] route ───────────────────────────────

describe("MRW-024: Admin Doctor Management — PATCH/DELETE route", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(patchRoutePath, "utf-8")
  })

  it("exports a PATCH handler", () => {
    expect(content).toMatch(/export.*PATCH|export.*function.*PATCH/)
  })

  it("exports a DELETE handler", () => {
    expect(content).toMatch(/export.*DELETE|export.*function.*DELETE/)
  })

  it("exports a GET handler to fetch a single doctor", () => {
    expect(content).toMatch(/export.*GET|export.*function.*GET/)
  })

  it("uses requireRole to enforce ADMIN access", () => {
    expect(content).toMatch(/requireRole/)
    expect(content).toMatch(/ADMIN/)
  })

  it("uses prisma.doctor.update for PATCH", () => {
    expect(content).toMatch(/prisma\.doctor\.update/)
  })

  it("uses prisma.doctor.delete for DELETE", () => {
    expect(content).toMatch(/prisma\.doctor\.delete/)
  })

  it("returns 200 on successful update", () => {
    expect(content).toMatch(/200/)
  })

  it("returns 404 when doctor not found", () => {
    expect(content).toMatch(/404/)
  })

  it("validates input for PATCH using validateDoctor or partial check", () => {
    expect(content).toMatch(/validateDoctor|validate/)
  })

  it("supports toggling is_active status", () => {
    expect(content).toMatch(/is_active/)
  })
})

// ─── Doctor validator ─────────────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — Validator content", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(validatorPath, "utf-8")
  })

  it("exports a validateDoctor function", () => {
    expect(content).toMatch(/export.*validateDoctor/)
  })

  it("validates full_name field (required)", () => {
    expect(content).toMatch(/full_name/)
  })

  it("validates email field (required)", () => {
    expect(content).toMatch(/email/)
  })

  it("validates specialization_id field (required)", () => {
    expect(content).toMatch(/specialization_id/)
  })

  it("validates bio field (required)", () => {
    expect(content).toMatch(/bio/)
  })

  it("validates photo_url field (required)", () => {
    expect(content).toMatch(/photo_url/)
  })

  it("validates consultation_price field (required, positive number)", () => {
    expect(content).toMatch(/consultation_price/)
  })

  it("validates is_active as boolean", () => {
    expect(content).toMatch(/is_active/)
  })
})

// ─── Doctor validator logic ───────────────────────────────────────────────────

describe("MRW-024: Admin Doctor Management — Validator logic", () => {
  let validateDoctor: (
    data: Record<string, unknown>,
    partial?: boolean
  ) => { success: boolean; errors?: Record<string, string> }

  beforeAll(async () => {
    const mod = await import("@/lib/validators/doctor")
    validateDoctor = mod.validateDoctor as typeof validateDoctor
  })

  const validData = {
    full_name: "Dr. Maria Garcia",
    email: "maria.garcia@clinic.com",
    phone: "+1-555-123-4567",
    specialization_id: "clxyz1234",
    bio: "Experienced cardiologist with 10 years in practice.",
    photo_url: "https://example.com/photo.jpg",
    consultation_price: 150,
    is_active: true,
  }

  it("accepts valid full doctor data", () => {
    const result = validateDoctor(validData)
    expect(result.success).toBe(true)
  })

  it("rejects missing full_name", () => {
    const { full_name: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.full_name).toBeDefined()
  })

  it("rejects empty full_name", () => {
    const result = validateDoctor({ ...validData, full_name: "" })
    expect(result.success).toBe(false)
    expect(result.errors?.full_name).toBeDefined()
  })

  it("rejects missing email", () => {
    const { email: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.email).toBeDefined()
  })

  it("rejects invalid email format", () => {
    const result = validateDoctor({ ...validData, email: "not-an-email" })
    expect(result.success).toBe(false)
    expect(result.errors?.email).toBeDefined()
  })

  it("rejects missing specialization_id", () => {
    const { specialization_id: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.specialization_id).toBeDefined()
  })

  it("rejects missing bio", () => {
    const { bio: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.bio).toBeDefined()
  })

  it("rejects missing photo_url", () => {
    const { photo_url: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.photo_url).toBeDefined()
  })

  it("rejects missing consultation_price", () => {
    const { consultation_price: _, ...rest } = validData
    const result = validateDoctor(rest)
    expect(result.success).toBe(false)
    expect(result.errors?.consultation_price).toBeDefined()
  })

  it("rejects zero consultation_price", () => {
    const result = validateDoctor({ ...validData, consultation_price: 0 })
    expect(result.success).toBe(false)
    expect(result.errors?.consultation_price).toBeDefined()
  })

  it("rejects negative consultation_price", () => {
    const result = validateDoctor({ ...validData, consultation_price: -10 })
    expect(result.success).toBe(false)
    expect(result.errors?.consultation_price).toBeDefined()
  })

  it("accepts phone as optional (undefined)", () => {
    const result = validateDoctor({ ...validData, phone: undefined })
    expect(result.success).toBe(true)
  })

  it("accepts phone as optional (empty string)", () => {
    const result = validateDoctor({ ...validData, phone: "" })
    expect(result.success).toBe(true)
  })

  it("in partial mode, accepts missing required fields", () => {
    const result = validateDoctor({ is_active: false }, true)
    expect(result.success).toBe(true)
  })

  it("in partial mode, still rejects invalid email when provided", () => {
    const result = validateDoctor({ email: "bad-email" }, true)
    expect(result.success).toBe(false)
    expect(result.errors?.email).toBeDefined()
  })

  it("in partial mode, still rejects negative price when provided", () => {
    const result = validateDoctor({ consultation_price: -5 }, true)
    expect(result.success).toBe(false)
    expect(result.errors?.consultation_price).toBeDefined()
  })
})

// ─── Schedule route — file structure ──────────────────────────────────────────

const scheduleRoutePath = path.join(
  root,
  "src/app/api/admin/doctors/[id]/schedule/route.ts"
)

describe("MRW-024 retry: Doctor schedule route — File structure", () => {
  it("has schedule route at src/app/api/admin/doctors/[id]/schedule/route.ts", () => {
    expect(fs.existsSync(scheduleRoutePath)).toBe(true)
  })
})

// ─── Schedule route — content ──────────────────────────────────────────────────

describe("MRW-024 retry: Doctor schedule route — Content", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(scheduleRoutePath, "utf-8")
  })

  it("exports a POST handler", () => {
    expect(content).toMatch(/export.*POST|export.*function.*POST/)
  })

  it("exports a PATCH handler", () => {
    expect(content).toMatch(/export.*PATCH|export.*function.*PATCH/)
  })

  it("exports a DELETE handler", () => {
    expect(content).toMatch(/export.*DELETE|export.*function.*DELETE/)
  })

  it("exports a GET handler", () => {
    expect(content).toMatch(/export.*GET|export.*function.*GET/)
  })

  it("uses requireRole to enforce ADMIN access", () => {
    expect(content).toMatch(/requireRole/)
    expect(content).toMatch(/ADMIN/)
  })

  it("uses prisma.doctorSchedule for schedule management", () => {
    expect(content).toMatch(/prisma\.doctorSchedule/)
  })

  it("uses upsert or create for POST", () => {
    expect(content).toMatch(/\.upsert|\.create/)
  })

  it("uses update for PATCH", () => {
    expect(content).toMatch(/\.update/)
  })

  it("uses delete for DELETE", () => {
    expect(content).toMatch(/\.delete/)
  })

  it("handles weekday field", () => {
    expect(content).toMatch(/weekday/)
  })

  it("handles start_time field", () => {
    expect(content).toMatch(/start_time/)
  })

  it("handles end_time field", () => {
    expect(content).toMatch(/end_time/)
  })

  it("handles slot_duration_minutes field", () => {
    expect(content).toMatch(/slot_duration_minutes/)
  })

  it("handles is_active toggle", () => {
    expect(content).toMatch(/is_active/)
  })

  it("returns 404 when doctor not found", () => {
    expect(content).toMatch(/404/)
  })

  it("returns 400 for validation errors", () => {
    expect(content).toMatch(/400/)
  })
})

// ─── Edit page — schedule management section ──────────────────────────────────

describe("MRW-024 retry: Edit doctor page — Schedule management", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(editPagePath, "utf-8")
  })

  it("has a schedule management section heading", () => {
    expect(content).toMatch(/[Ss]chedule|Weekly [Ss]chedule|[Ss]chedule [Mm]anagement/)
  })

  it("calls schedule API route (/api/admin/doctors/:id/schedule)", () => {
    expect(content).toMatch(/\/api\/admin\/doctors.*schedule|schedule.*\/api\/admin\/doctors/)
  })

  it("renders weekday options or references weekday", () => {
    expect(content).toMatch(/weekday|MONDAY|TUESDAY|WEDNESDAY/)
  })

  it("has start_time input in the schedule section", () => {
    expect(content).toMatch(/start_time/)
  })

  it("has end_time input in the schedule section", () => {
    expect(content).toMatch(/end_time/)
  })

  it("has slot_duration_minutes input", () => {
    expect(content).toMatch(/slot_duration_minutes/)
  })

  it("has is_active toggle in schedule entries", () => {
    // Already present from main form, but schedule section must also reference it
    // We check for multiple is_active occurrences (form + schedule)
    const matches = (content.match(/is_active/g) ?? []).length
    expect(matches).toBeGreaterThanOrEqual(2)
  })

  it("uses POST or PUT/PATCH to save schedule entries", () => {
    expect(content).toMatch(/POST|PATCH|PUT/)
  })
})

// ─── Edit page — delete doctor button ─────────────────────────────────────────

describe("MRW-024 retry: Edit doctor page — Delete button", () => {
  let content: string

  beforeAll(() => {
    content = fs.readFileSync(editPagePath, "utf-8")
  })

  it("has a Delete Doctor button or link", () => {
    expect(content).toMatch(/[Dd]elete.*[Dd]octor|[Dd]elete/)
  })

  it("calls DELETE /api/admin/doctors/:id on confirmation", () => {
    expect(content).toMatch(/DELETE/)
  })

  it("has a confirmation dialog before delete (window.confirm or similar)", () => {
    expect(content).toMatch(/confirm|[Cc]onfirm/)
  })

  it("navigates to /admin/doctors after successful delete", () => {
    expect(content).toMatch(/router\.push.*\/admin\/doctors|\/admin\/doctors.*router\.push/)
  })
})
