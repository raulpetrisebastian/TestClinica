/**
 * MRW-027: Form Validation + Loading/Error States
 *
 * Strategy: file-content (regex on source) tests for client components
 * that cannot be rendered in Jest node env (established pattern — findings.md).
 * Pure logic tests for validators.
 */

import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

// ─── File structure ────────────────────────────────────────────────────────────

describe("MRW-027: File structure", () => {
  it("has booking validator at src/lib/validators/booking.ts", () => {
    expect(
      fs.existsSync(path.join(root, "src/lib/validators/booking.ts"))
    ).toBe(true)
  })

  it("has login validator at src/lib/validators/login.ts", () => {
    expect(
      fs.existsSync(path.join(root, "src/lib/validators/login.ts"))
    ).toBe(true)
  })

  it("has toast component at src/components/ui/toast.tsx", () => {
    expect(
      fs.existsSync(path.join(root, "src/components/ui/toast.tsx"))
    ).toBe(true)
  })

  it("has use-toast hook at src/components/ui/use-toast.ts", () => {
    expect(
      fs.existsSync(path.join(root, "src/components/ui/use-toast.ts"))
    ).toBe(true)
  })

  it("has Toaster component at src/components/ui/toaster.tsx", () => {
    expect(
      fs.existsSync(path.join(root, "src/components/ui/toaster.tsx"))
    ).toBe(true)
  })

  it("has LoadingSpinner at src/components/shared/LoadingSpinner.tsx", () => {
    expect(
      fs.existsSync(path.join(root, "src/components/shared/LoadingSpinner.tsx"))
    ).toBe(true)
  })

  it("has ErrorBoundary at src/components/shared/ErrorBoundary.tsx", () => {
    expect(
      fs.existsSync(path.join(root, "src/components/shared/ErrorBoundary.tsx"))
    ).toBe(true)
  })
})

// ─── Booking validator logic ───────────────────────────────────────────────────

describe("MRW-027: Booking validator — logic", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let validateBooking: (data: Record<string, unknown>) => { success: boolean; errors?: Record<string, string> }

  beforeAll(async () => {
    const mod = await import("@/lib/validators/booking")
    validateBooking = mod.validateBooking
  })

  it("accepts valid booking data", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      date: "2026-04-15",
      startTime: "09:00",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing doctorId", () => {
    const result = validateBooking({
      date: "2026-04-15",
      startTime: "09:00",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.doctorId).toBeTruthy()
  })

  it("rejects missing date", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      startTime: "09:00",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.date).toBeTruthy()
  })

  it("rejects missing startTime", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      date: "2026-04-15",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.startTime).toBeTruthy()
  })

  it("rejects missing specialization_id", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      date: "2026-04-15",
      startTime: "09:00",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.specialization_id).toBeTruthy()
  })

  it("rejects invalid date format", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      date: "not-a-date",
      startTime: "09:00",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.date).toBeTruthy()
  })

  it("rejects invalid time format", () => {
    const result = validateBooking({
      doctorId: "doctor-uuid-123",
      date: "2026-04-15",
      startTime: "25:99",
      specialization_id: "spec-uuid-456",
    })
    expect(result.success).toBe(false)
    expect(result.errors?.startTime).toBeTruthy()
  })

  it("returns patient-friendly error messages", () => {
    const result = validateBooking({})
    expect(result.success).toBe(false)
    // All messages should be non-empty human-readable strings
    if (result.errors) {
      Object.values(result.errors).forEach((msg) => {
        expect(typeof msg).toBe("string")
        expect(msg.length).toBeGreaterThan(0)
      })
    }
  })
})

// ─── Login validator logic ─────────────────────────────────────────────────────

describe("MRW-027: Login validator — logic", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let validateLogin: (data: Record<string, unknown>) => { success: boolean; errors?: Record<string, string> }

  beforeAll(async () => {
    const mod = await import("@/lib/validators/login")
    validateLogin = mod.validateLogin
  })

  it("accepts valid login credentials", () => {
    const result = validateLogin({
      email: "patient@example.com",
      password: "SecurePass1",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing email", () => {
    const result = validateLogin({ password: "SecurePass1" })
    expect(result.success).toBe(false)
    expect(result.errors?.email).toBeTruthy()
  })

  it("rejects invalid email format", () => {
    const result = validateLogin({ email: "not-an-email", password: "SecurePass1" })
    expect(result.success).toBe(false)
    expect(result.errors?.email).toBeTruthy()
  })

  it("rejects missing password", () => {
    const result = validateLogin({ email: "patient@example.com" })
    expect(result.success).toBe(false)
    expect(result.errors?.password).toBeTruthy()
  })

  it("rejects empty password", () => {
    const result = validateLogin({ email: "patient@example.com", password: "" })
    expect(result.success).toBe(false)
    expect(result.errors?.password).toBeTruthy()
  })

  it("returns patient-friendly error messages", () => {
    const result = validateLogin({})
    expect(result.success).toBe(false)
    if (result.errors) {
      Object.values(result.errors).forEach((msg) => {
        expect(typeof msg).toBe("string")
        expect(msg.length).toBeGreaterThan(0)
      })
    }
  })
})

// ─── Toast component content tests ────────────────────────────────────────────

describe("MRW-027: Toast component", () => {
  let toastSrc: string
  let useToastSrc: string
  let toasterSrc: string

  beforeAll(() => {
    toastSrc = fs.readFileSync(
      path.join(root, "src/components/ui/toast.tsx"),
      "utf-8"
    )
    useToastSrc = fs.readFileSync(
      path.join(root, "src/components/ui/use-toast.ts"),
      "utf-8"
    )
    toasterSrc = fs.readFileSync(
      path.join(root, "src/components/ui/toaster.tsx"),
      "utf-8"
    )
  })

  it("toast.tsx is a client component", () => {
    expect(toastSrc).toContain('"use client"')
  })

  it("toast.tsx exports Toast or ToastProvider", () => {
    expect(toastSrc).toMatch(/export.*Toast|Toast.*export/)
  })

  it("toast.tsx exports a toast variant for destructive (error) state", () => {
    expect(toastSrc).toMatch(/destructive/)
  })

  it("use-toast.ts exports useToast hook", () => {
    expect(useToastSrc).toMatch(/export.*useToast|useToast.*export/)
  })

  it("use-toast.ts exports a toast() function", () => {
    expect(useToastSrc).toMatch(/export.*toast|toast.*export/)
  })

  it("toaster.tsx is a client component", () => {
    expect(toasterSrc).toContain('"use client"')
  })

  it("toaster.tsx exports a Toaster component", () => {
    expect(toasterSrc).toMatch(/export.*Toaster|Toaster.*export/)
  })

  it("toaster.tsx uses useToast hook", () => {
    expect(toasterSrc).toMatch(/useToast/)
  })
})

// ─── Root layout includes Toaster ─────────────────────────────────────────────

describe("MRW-027: Root layout includes Toaster", () => {
  let layoutSrc: string

  beforeAll(() => {
    layoutSrc = fs.readFileSync(
      path.join(root, "src/app/layout.tsx"),
      "utf-8"
    )
  })

  it("imports Toaster component", () => {
    expect(layoutSrc).toMatch(/Toaster/)
  })

  it("renders <Toaster /> in the layout", () => {
    expect(layoutSrc).toMatch(/<Toaster/)
  })
})

// ─── LoadingSpinner component ─────────────────────────────────────────────────

describe("MRW-027: LoadingSpinner component", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/components/shared/LoadingSpinner.tsx"),
      "utf-8"
    )
  })

  it("exports a LoadingSpinner component", () => {
    expect(src).toMatch(/export.*LoadingSpinner|LoadingSpinner.*export/)
  })

  it("renders an accessible spinner (aria attributes or role)", () => {
    expect(src).toMatch(/aria-|role=/)
  })

  it("accepts a size or className prop", () => {
    expect(src).toMatch(/className|size/)
  })
})

// ─── ErrorBoundary component ──────────────────────────────────────────────────

describe("MRW-027: ErrorBoundary component", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/components/shared/ErrorBoundary.tsx"),
      "utf-8"
    )
  })

  it("is a client component (uses 'use client')", () => {
    expect(src).toContain('"use client"')
  })

  it("extends React.Component (class-based error boundary)", () => {
    expect(src).toMatch(/extends.*Component|Component.*extends/)
  })

  it("implements componentDidCatch or getDerivedStateFromError", () => {
    expect(src).toMatch(/componentDidCatch|getDerivedStateFromError/)
  })

  it("renders a fallback UI when an error occurs", () => {
    expect(src).toMatch(/fallback|error.*occurred|something.*wrong|unexpected/i)
  })

  it("exports ErrorBoundary", () => {
    expect(src).toMatch(/export.*ErrorBoundary|ErrorBoundary.*export/)
  })
})

// ─── Login page — validation polishing ────────────────────────────────────────

describe("MRW-027: Login page — inline validation + loading states", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/(auth)/login/page.tsx"),
      "utf-8"
    )
  })

  it("has isLoading state to disable submit during submission", () => {
    expect(src).toMatch(/isLoading|loading/)
  })

  it("disables submit button while loading", () => {
    expect(src).toMatch(/disabled.*isLoading|disabled.*loading|isLoading.*disabled/)
  })

  it("shows inline error message for failed login", () => {
    expect(src).toMatch(/error|Error/)
  })

  it("shows loading text or spinner during submission", () => {
    expect(src).toMatch(/[Ss]igning.*in|[Ll]oading|\.\.\./)
  })
})

// ─── Register page — validation polishing ─────────────────────────────────────

describe("MRW-027: Register page — inline validation", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/(auth)/register/page.tsx"),
      "utf-8"
    )
  })

  it("shows per-field validation errors (fieldErrors)", () => {
    expect(src).toMatch(/fieldErrors|field_errors/)
  })

  it("shows inline field error below full_name input", () => {
    expect(src).toMatch(/fieldErrors\.full_name/)
  })

  it("shows inline field error below email input", () => {
    expect(src).toMatch(/fieldErrors\.email/)
  })

  it("shows inline field error below password input", () => {
    expect(src).toMatch(/fieldErrors\.password/)
  })

  it("shows inline field error below confirm_password input", () => {
    expect(src).toMatch(/fieldErrors\.confirm_password/)
  })

  it("disables submit button while loading", () => {
    expect(src).toMatch(/disabled.*isLoading|disabled.*loading|isLoading.*disabled/)
  })

  it("shows loading text during submission", () => {
    expect(src).toMatch(/[Cc]reating|[Ss]ubmitting|\.\.\./)
  })
})

// ─── Patient account page — validation polishing ──────────────────────────────

describe("MRW-027: Patient account page — inline validation + loading states", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/patient/account/page.tsx"),
      "utf-8"
    )
  })

  it("shows per-field validation errors", () => {
    expect(src).toMatch(/fieldErrors/)
  })

  it("shows inline error below full_name", () => {
    expect(src).toMatch(/fieldErrors\.full_name/)
  })

  it("disables save button while saving", () => {
    expect(src).toMatch(/disabled.*isSaving|isSaving.*disabled/)
  })

  it("shows saving text during submission", () => {
    expect(src).toMatch(/[Ss]aving/)
  })
})

// ─── Admin doctor form — validation polishing ─────────────────────────────────

describe("MRW-027: Admin doctor new page — inline validation + loading states", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/admin/doctors/new/page.tsx"),
      "utf-8"
    )
  })

  it("shows per-field validation errors (errors state)", () => {
    expect(src).toMatch(/errors\.|setErrors/)
  })

  it("shows inline error below full_name", () => {
    expect(src).toMatch(/errors\.full_name/)
  })

  it("shows inline error below email", () => {
    expect(src).toMatch(/errors\.email/)
  })

  it("disables submit button while loading", () => {
    expect(src).toMatch(/disabled.*loading|loading.*disabled/)
  })

  it("shows saving/loading text during submission", () => {
    expect(src).toMatch(/[Ss]aving|[Ll]oading|\.\.\./)
  })
})

// ─── Patient appointments page — empty states ─────────────────────────────────

describe("MRW-027: Patient appointments page — empty states with guidance", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/patient/appointments/page.tsx"),
      "utf-8"
    )
  })

  it("shows empty state for upcoming appointments with guidance", () => {
    // Should have some text + a link when no upcoming appointments
    expect(src).toMatch(/No upcoming|upcoming.*empty|0.*upcoming/i)
  })

  it("shows a booking link in the upcoming empty state", () => {
    // Must encourage the user to book
    expect(src).toMatch(/[Bb]ook.*appointment|href.*booking|href.*doctors/)
  })

  it("shows empty state for past appointments", () => {
    expect(src).toMatch(/No past|past.*empty|0.*past/i)
  })
})

// ─── Admin doctors page — empty state ─────────────────────────────────────────

describe("MRW-027: Admin doctors page — empty state with guidance", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/admin/doctors/page.tsx"),
      "utf-8"
    )
  })

  it("shows an empty state with a link to add a doctor", () => {
    expect(src).toMatch(/No doctors|doctor.*empty|0.*doctor/i)
    expect(src).toMatch(/Add.*doctor|doctor.*new|\/admin\/doctors\/new/i)
  })
})

// ─── Admin users page — empty state ───────────────────────────────────────────

describe("MRW-027: Admin users page — empty state with guidance", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/admin/users/page.tsx"),
      "utf-8"
    )
  })

  it("shows a no-users empty state message", () => {
    expect(src).toMatch(/No users|users.*empty|0.*user/i)
  })
})

// ─── Booking page — validation polishing ──────────────────────────────────────

describe("MRW-027: Booking page — loading and error states", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/app/(public)/booking/page.tsx"),
      "utf-8"
    )
  })

  it("shows loading state during doctors fetch", () => {
    expect(src).toMatch(/doctorsLoading|loading.*doctor/i)
  })

  it("shows error state if doctors fail to load", () => {
    expect(src).toMatch(/doctorsError|error.*doctor/i)
  })

  it("shows loading state during slot fetch", () => {
    expect(src).toMatch(/slotsLoading|loading.*slot/i)
  })

  it("disables confirm button during submission", () => {
    expect(src).toMatch(/disabled.*isSubmitting|isSubmitting.*disabled/)
  })

  it("shows a booking error message", () => {
    expect(src).toMatch(/bookingError/)
  })

  it("shows empty state when no slots available", () => {
    expect(src).toMatch(/No available|no.*slot|slot.*empty/i)
  })
})

// ─── Contact form — validation and loading states (already polished) ──────────

describe("MRW-027: Contact form — validation and loading states", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(
      path.join(root, "src/components/contact/ContactForm.tsx"),
      "utf-8"
    )
  })

  it("shows per-field inline validation errors", () => {
    expect(src).toMatch(/errors\.|setErrors/)
  })

  it("disables submit button while loading", () => {
    expect(src).toMatch(/disabled.*loading|loading.*disabled/)
  })

  it("shows a success state after form submission", () => {
    expect(src).toMatch(/success|Success/)
  })

  it("shows error state on server error", () => {
    expect(src).toMatch(/error|Error/)
  })
})
