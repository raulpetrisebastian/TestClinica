/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * MRW-016: Email Abstraction + Booking Confirmation
 *
 * Tests for src/lib/email/index.ts
 *
 * Strategy:
 * - Unit tests for sendEmail: verify console.log is called in dev/test mode
 * - Unit tests for sendBookingConfirmation: verify template content
 * - Integration structure test: verify appointments route calls sendBookingConfirmation
 */

import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const emailModulePath = path.join(root, "src/lib/email/index.ts")
const appointmentRoutePath = path.join(
  root,
  "src/app/api/appointments/route.ts"
)

// ─── Static / structural tests ───────────────────────────────────────────────

describe("MRW-016: Email Module — structure", () => {
  it("has email module at src/lib/email/index.ts", () => {
    expect(fs.existsSync(emailModulePath)).toBe(true)
  })

  describe("email module source code", () => {
    let src: string

    beforeAll(() => {
      src = fs.readFileSync(emailModulePath, "utf-8")
    })

    it("exports sendEmail function", () => {
      expect(src).toMatch(/export\s+(?:async\s+)?function\s+sendEmail/)
    })

    it("exports sendBookingConfirmation function", () => {
      expect(src).toMatch(
        /export\s+(?:async\s+)?function\s+sendBookingConfirmation/
      )
    })

    it("uses console.log for dev/test mode (no real SMTP in dev)", () => {
      expect(src).toMatch(/console\.log/)
    })

    it("references NODE_ENV to determine dev vs prod mode", () => {
      expect(src).toMatch(/NODE_ENV/)
    })

    it("references EMAIL_FROM env var for sender address", () => {
      expect(src).toMatch(/EMAIL_FROM/)
    })

    it("template includes doctor name placeholder", () => {
      expect(src).toMatch(/full_name|doctorName|doctor\.full_name/)
    })

    it("template includes appointment date placeholder", () => {
      expect(src).toMatch(/appointment_date|date/)
    })

    it("template includes appointment time placeholder", () => {
      expect(src).toMatch(/appointment_time|time/)
    })
  })

  describe("appointments route source code calls sendBookingConfirmation", () => {
    let src: string

    beforeAll(() => {
      src = fs.readFileSync(appointmentRoutePath, "utf-8")
    })

    it("imports sendBookingConfirmation from email module", () => {
      expect(src).toMatch(/sendBookingConfirmation/)
    })

    it("calls sendBookingConfirmation after appointment creation", () => {
      // The call site (await sendBookingConfirmation(...)) must appear after appointment.create
      const createIndex = src.indexOf("appointment.create")
      // Skip the import declaration by finding the call invocation (await sendBookingConfirmation)
      const callIndex = src.indexOf("await sendBookingConfirmation")
      expect(createIndex).toBeGreaterThan(-1)
      expect(callIndex).toBeGreaterThan(-1)
      expect(callIndex).toBeGreaterThan(createIndex)
    })
  })
})

// ─── Behavioral tests ─────────────────────────────────────────────────────────

describe("MRW-016: sendEmail — behavior in test/dev environment", () => {
  let sendEmail: (params: {
    to: string
    subject: string
    html: string
  }) => Promise<void>

  beforeAll(async () => {
    const mod = await import("@/lib/email")
    sendEmail = mod.sendEmail
  })

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("does not throw in test environment", async () => {
    await expect(
      sendEmail({ to: "patient@test.com", subject: "Test", html: "<p>Hi</p>" })
    ).resolves.not.toThrow()
  })

  it("logs email to console in non-production environment", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})

    await sendEmail({
      to: "patient@test.com",
      subject: "Booking Confirmed",
      html: "<p>Your appointment</p>",
    })

    expect(consoleSpy).toHaveBeenCalled()
    const logOutput = consoleSpy.mock.calls
      .flat()
      .map((a) => String(a))
      .join(" ")
    expect(logOutput).toMatch(/patient@test\.com|Booking Confirmed/)
  })

  it("logs recipient address in console output", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})

    await sendEmail({
      to: "doctor-patient@clinic.com",
      subject: "Appointment",
      html: "<p>details</p>",
    })

    const logOutput = consoleSpy.mock.calls
      .flat()
      .map((a) => String(a))
      .join(" ")
    expect(logOutput).toMatch(/doctor-patient@clinic\.com/)
  })

  it("logs subject in console output", async () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})

    await sendEmail({
      to: "x@example.com",
      subject: "Unique Subject 42",
      html: "<p>body</p>",
    })

    const logOutput = consoleSpy.mock.calls
      .flat()
      .map((a) => String(a))
      .join(" ")
    expect(logOutput).toMatch(/Unique Subject 42/)
  })
})

describe("MRW-016: sendBookingConfirmation — behavior", () => {
  let sendEmail: jest.MockedFunction<
    (params: { to: string; subject: string; html: string }) => Promise<void>
  >
  let sendBookingConfirmation: (
    appointment: {
      id: string
      appointment_date: Date
      appointment_time: string
    },
    patient: { email: string; full_name: string },
    doctor: { full_name: string; specialization?: { name: string } | null }
  ) => Promise<void>

  beforeEach(() => {
    jest.resetModules()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("calls sendEmail with patient email as recipient", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})

    await sendBookingConfirmation(
      {
        id: "appt-001",
        appointment_date: new Date("2027-01-04"),
        appointment_time: "09:00",
      },
      { email: "patient@test.com", full_name: "John Doe" },
      { full_name: "Dr. Smith", specialization: { name: "Cardiology" } }
    )

    const logOutput = consoleSpy.mock.calls
      .flat()
      .map((a) => String(a))
      .join(" ")
    expect(logOutput).toMatch(/patient@test\.com/)
    consoleSpy.mockRestore()
  })

  it("email subject references booking or confirmation", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {})

    await sendBookingConfirmation(
      {
        id: "appt-002",
        appointment_date: new Date("2027-02-15"),
        appointment_time: "14:30",
      },
      { email: "jane@test.com", full_name: "Jane Doe" },
      { full_name: "Dr. Patel", specialization: null }
    )

    const logOutput = consoleSpy.mock.calls
      .flat()
      .map((a) => String(a))
      .join(" ")
    // Subject must contain something about confirmation/booking/appointment
    expect(logOutput).toMatch(/[Cc]onfirm|[Bb]ook|[Aa]ppointment/)
    consoleSpy.mockRestore()
  })

  it("email html includes doctor name", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const captured: { html: string }[] = []
    jest.spyOn(console, "log").mockImplementation((...args) => {
      captured.push(...args)
    })

    await sendBookingConfirmation(
      {
        id: "appt-003",
        appointment_date: new Date("2027-03-10"),
        appointment_time: "10:00",
      },
      { email: "bob@test.com", full_name: "Bob Smith" },
      { full_name: "Dr. Martinez", specialization: { name: "Neurology" } }
    )

    const output = captured.map((a) => String(a)).join(" ")
    expect(output).toMatch(/Dr\. Martinez/)

    jest.restoreAllMocks()
  })

  it("email html includes appointment date", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const captured: unknown[] = []
    jest.spyOn(console, "log").mockImplementation((...args) => {
      captured.push(...args)
    })

    await sendBookingConfirmation(
      {
        id: "appt-004",
        appointment_date: new Date("2027-06-20"),
        appointment_time: "11:00",
      },
      { email: "alice@test.com", full_name: "Alice" },
      { full_name: "Dr. Kim", specialization: { name: "Dermatology" } }
    )

    const output = captured.map((a) => String(a)).join(" ")
    // Date should appear in some recognisable format
    expect(output).toMatch(/2027/)

    jest.restoreAllMocks()
  })

  it("email html includes appointment time", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const captured: unknown[] = []
    jest.spyOn(console, "log").mockImplementation((...args) => {
      captured.push(...args)
    })

    await sendBookingConfirmation(
      {
        id: "appt-005",
        appointment_date: new Date("2027-07-01"),
        appointment_time: "15:45",
      },
      { email: "carol@test.com", full_name: "Carol" },
      { full_name: "Dr. Jones", specialization: { name: "Orthopedics" } }
    )

    const output = captured.map((a) => String(a)).join(" ")
    expect(output).toMatch(/15:45/)

    jest.restoreAllMocks()
  })

  it("email html includes specialization when provided", async () => {
    const mod = await import("@/lib/email")
    sendBookingConfirmation = mod.sendBookingConfirmation

    const captured: unknown[] = []
    jest.spyOn(console, "log").mockImplementation((...args) => {
      captured.push(...args)
    })

    await sendBookingConfirmation(
      {
        id: "appt-006",
        appointment_date: new Date("2027-08-05"),
        appointment_time: "08:00",
      },
      { email: "eve@test.com", full_name: "Eve" },
      { full_name: "Dr. Chen", specialization: { name: "Ophthalmology" } }
    )

    const output = captured.map((a) => String(a)).join(" ")
    expect(output).toMatch(/Ophthalmology/)

    jest.restoreAllMocks()
  })
})

// ─── Graceful failure test ────────────────────────────────────────────────────

describe("MRW-016: Graceful email failure in appointments route", () => {
  it("appointments route source does not let email failure propagate (try/catch around email call)", () => {
    const src = fs.readFileSync(appointmentRoutePath, "utf-8")
    // The email call must be inside a try/catch or use .catch() to swallow errors
    // We verify by checking that the email call is inside a try block or
    // that there is error handling around it (catch/finally or .catch)
    const hasGracefulHandling =
      /sendBookingConfirmation[\s\S]{0,300}catch|catch[\s\S]{0,300}sendBookingConfirmation|\.catch\(/.test(
        src
      )
    expect(hasGracefulHandling).toBe(true)
  })
})
