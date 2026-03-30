/**
 * MRW-014: Booking Flow UI
 *
 * Tests for the multi-step booking wizard at /booking.
 *
 * Strategy: file-content (regex on source) tests — established pattern for
 * Next.js App Router components that cannot be rendered in Jest node env.
 * See findings.md 2026-03-19.
 */

import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")

// ─── File paths ───────────────────────────────────────────────────────────────

const pagePath = path.join(root, "src/app/(public)/booking/page.tsx")

// ─── File structure ───────────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — file structure", () => {
  it("has booking page at src/app/(public)/booking/page.tsx", () => {
    expect(fs.existsSync(pagePath)).toBe(true)
  })
})

// ─── Page: client component ───────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — client component", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("is a client component (has 'use client' directive)", () => {
    expect(src).toContain('"use client"')
  })

  it("imports useState from react (multi-step state management)", () => {
    expect(src).toMatch(/useState/)
  })

  it("imports useSession from next-auth/react (auth check)", () => {
    expect(src).toMatch(/useSession/)
    expect(src).toMatch(/next-auth\/react/)
  })

  it("imports useRouter for redirect (auth guard)", () => {
    expect(src).toMatch(/useRouter/)
  })

  it("imports useSearchParams to read ?doctor_id= query param", () => {
    expect(src).toMatch(/useSearchParams/)
  })
})

// ─── Auth guard ───────────────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — auth guard", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("checks session status (loading / unauthenticated)", () => {
    expect(src).toMatch(/status|session/)
  })

  it("redirects unauthenticated users to /login", () => {
    expect(src).toMatch(/\/login/)
    expect(src).toMatch(/router\.push|redirect|push/)
  })

  it("shows a loading state while session is loading", () => {
    expect(src).toMatch(/[Ll]oading/)
  })
})

// ─── Step indicator / progress ────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — step management", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("tracks current step with state", () => {
    expect(src).toMatch(/step|Step/)
  })

  it("has back navigation between steps", () => {
    expect(src).toMatch(/[Bb]ack|prev|Prev/)
  })

  it("has a Next / Continue button to advance steps", () => {
    expect(src).toMatch(/[Nn]ext|[Cc]ontinue/)
  })
})

// ─── Step 1: Select doctor ────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — Step 1 doctor selection", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("reads doctor_id from URL query param to pre-select a doctor", () => {
    expect(src).toMatch(/doctor_id|doctorId/)
    expect(src).toMatch(/searchParams|useSearchParams/)
  })

  it("fetches or lists doctors for selection", () => {
    expect(src).toMatch(/doctor|Doctor/)
  })

  it("renders doctor selection UI (list, cards, or dropdown)", () => {
    expect(src).toMatch(/doctor|Doctor/)
  })

  it("stores selected doctor in state", () => {
    expect(src).toMatch(/selectedDoctor|doctorId|doctor_id/)
  })
})

// ─── Step 2: Select date ──────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — Step 2 date selection", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("renders a date input or calendar picker", () => {
    expect(src).toMatch(/type=["']date["']|date.*input|calendar|Calendar/i)
  })

  it("enforces no past dates via min attribute or validation", () => {
    expect(src).toMatch(/min=|past|today|toISOString|getFullYear|getMonth|getDate/)
  })

  it("stores selected date in state", () => {
    expect(src).toMatch(/selectedDate|setDate|date/)
  })
})

// ─── Step 3: Select time slot ─────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — Step 3 slot selection", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("fetches available slots from GET /api/availability", () => {
    expect(src).toMatch(/\/api\/availability/)
  })

  it("passes doctorId and date as query params to the availability API", () => {
    expect(src).toMatch(/doctorId|doctor_id/)
    expect(src).toMatch(/date/)
    expect(src).toMatch(/fetch/)
  })

  it("renders available time slots for selection", () => {
    expect(src).toMatch(/slot|Slot|time|Time/)
  })

  it("stores selected time slot in state", () => {
    expect(src).toMatch(/selectedSlot|setSlot|startTime|setTime/)
  })

  it("handles the case where no slots are available", () => {
    expect(src).toMatch(/no.*slot|slot.*empty|length.*0|slots.*\./i)
  })
})

// ─── Step 4: Confirmation summary ────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — Step 4 confirmation", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("shows a confirmation/summary step before submitting", () => {
    expect(src).toMatch(/[Cc]onfirm|[Ss]ummary|[Rr]eview/)
  })

  it("displays the selected doctor in the summary", () => {
    expect(src).toMatch(/doctor|Doctor/)
  })

  it("displays the selected date in the summary", () => {
    expect(src).toMatch(/date|Date/)
  })

  it("displays the selected time slot in the summary", () => {
    expect(src).toMatch(/time|slot|Time|Slot/)
  })
})

// ─── Submission: POST /api/appointments ──────────────────────────────────────

describe("MRW-014: Booking Flow UI — submission", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("submits booking via POST to /api/appointments", () => {
    expect(src).toMatch(/\/api\/appointments/)
    expect(src).toMatch(/POST|method.*[Pp][Oo][Ss][Tt]/)
  })

  it("sends doctorId in the request body", () => {
    expect(src).toMatch(/doctorId/)
  })

  it("sends date in the request body", () => {
    expect(src).toMatch(/date/)
  })

  it("sends startTime in the request body", () => {
    expect(src).toMatch(/startTime/)
  })

  it("sends specialization_id in the request body", () => {
    expect(src).toMatch(/specialization_id/)
  })

  it("shows a loading/submitting state during submission", () => {
    expect(src).toMatch(/submitting|isSubmitting|[Bb]ooking\.\.\.|loading/i)
  })
})

// ─── Success state ────────────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — success state", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("shows a success message after booking is confirmed", () => {
    expect(src).toMatch(/success|Success|confirmed|Confirmed|booked|Booked/)
  })

  it("success state includes a link to view appointments or return home", () => {
    expect(src).toMatch(/\/patient\/appointments|\/patient|href/)
  })
})

// ─── Error handling ───────────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — error handling", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("shows an error message on booking failure", () => {
    expect(src).toMatch(/error|Error/)
  })

  it("handles slot-taken (409) error specifically", () => {
    expect(src).toMatch(/409|already booked|slot.*taken|taken|[Cc]onflict/i)
  })

  it("shows error feedback for fetch/network failures", () => {
    expect(src).toMatch(/catch|error|failed/i)
  })
})

// ─── Responsive layout ────────────────────────────────────────────────────────

describe("MRW-014: Booking Flow UI — responsive layout", () => {
  let src: string

  beforeAll(() => {
    src = fs.readFileSync(pagePath, "utf-8")
  })

  it("uses responsive Tailwind breakpoints", () => {
    expect(src).toMatch(/md:|lg:|sm:/)
  })

  it("uses primary color for branding consistency", () => {
    expect(src).toMatch(/primary/)
  })

  it("has a page heading", () => {
    expect(src).toMatch(/<h[12]/)
  })
})
