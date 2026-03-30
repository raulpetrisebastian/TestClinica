/**
 * MRW-015: Appointment Creation API
 *
 * Tests for POST /api/appointments
 *
 * Strategy:
 * - Static (structural) tests: verify file exists and contains required patterns
 * - Behavioral tests: mock prisma + requireRole and exercise the route handler directly
 */

import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const routePath = path.join(root, "src/app/api/appointments/route.ts")

// ─── Static / structural tests ───────────────────────────────────────────────

describe("MRW-015: Appointment Creation API — structure", () => {
  it("has route file at src/app/api/appointments/route.ts", () => {
    expect(fs.existsSync(routePath)).toBe(true)
  })

  describe("route source code", () => {
    let src: string

    beforeAll(() => {
      src = fs.readFileSync(routePath, "utf-8")
    })

    it("exports a POST handler", () => {
      expect(src).toMatch(/export\s+async\s+function\s+POST/)
    })

    it("uses requireRole to enforce PATIENT access", () => {
      expect(src).toMatch(/requireRole/)
      expect(src).toMatch(/PATIENT/)
    })

    it("uses prisma to create an appointment (directly or via transaction)", () => {
      // Inside a $transaction callback the client alias may be 'tx', not 'prisma'
      expect(src).toMatch(/appointment\.create/)
    })

    it("uses a prisma transaction for double-booking prevention", () => {
      expect(src).toMatch(/prisma\.\$transaction/)
    })

    it("checks slot availability inside the transaction", () => {
      expect(src).toMatch(/findFirst|findUnique/)
    })

    it("sets status to CONFIRMED on creation", () => {
      expect(src).toMatch(/CONFIRMED/)
    })

    it("computes end_datetime from start + slot duration", () => {
      expect(src).toMatch(/end_datetime/)
    })

    it("returns 409 for duplicate slot", () => {
      expect(src).toMatch(/409/)
    })

    it("returns 400 for validation errors", () => {
      expect(src).toMatch(/400/)
    })

    it("returns 401 via requireRole when unauthenticated", () => {
      expect(src).toMatch(/requireRole|401/)
    })

    it("uses NextResponse from next/server", () => {
      expect(src).toMatch(/NextResponse/)
    })

    it("validates doctorId field", () => {
      expect(src).toMatch(/doctorId|doctor_id/)
    })

    it("validates date field", () => {
      expect(src).toMatch(/date/)
    })

    it("validates startTime field", () => {
      expect(src).toMatch(/startTime|start_time/)
    })

    it("validates specialization_id field", () => {
      expect(src).toMatch(/specialization_id/)
    })
  })
})

// ─── Behavioral tests (mock prisma + auth) ───────────────────────────────────

// Mock modules before imports
jest.mock("@/lib/db", () => ({
  prisma: {
    doctor: {
      findUnique: jest.fn(),
    },
    appointment: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}))

jest.mock("@/lib/rbac", () => ({
  requireRole: jest.fn(),
}))

// Avoid loading next-auth internals
jest.mock("@/lib/auth/helpers", () => ({
  getServerAuthSession: jest.fn(),
}))

import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

const mockRequireRole = requireRole as jest.MockedFunction<typeof requireRole>
const mockPrisma = prisma as {
  doctor: { findUnique: jest.Mock }
  appointment: { findFirst: jest.Mock; create: jest.Mock }
  $transaction: jest.Mock
}

// A session object matching the shape used by requireRole
const patientSession = {
  user: { id: "patient-001", role: "PATIENT" as const, email: "patient@test.com", name: "Test Patient" },
  expires: "2099-01-01",
}

/** Build a minimal Request with a JSON body */
function makeRequest(body: Record<string, unknown>): Request {
  return new Request("http://localhost/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

// Monday 2027-01-04 — a future date
const FUTURE_DATE = "2027-01-04"
const VALID_BODY = {
  doctorId: "doctor-001",
  specialization_id: "spec-001",
  date: FUTURE_DATE,
  startTime: "09:00",
}

const MOCK_DOCTOR = {
  id: "doctor-001",
  is_active: true,
  specialization_id: "spec-001",
  schedules: [
    {
      weekday: "MONDAY",
      start_time: "09:00",
      end_time: "17:00",
      slot_duration_minutes: 30,
      is_active: true,
    },
  ],
}

const MOCK_CREATED_APPOINTMENT = {
  id: "appt-001",
  patient_id: "patient-001",
  doctor_id: "doctor-001",
  specialization_id: "spec-001",
  appointment_date: new Date(FUTURE_DATE),
  appointment_time: "09:00",
  start_datetime: new Date(`${FUTURE_DATE}T09:00:00.000Z`),
  end_datetime: new Date(`${FUTURE_DATE}T09:30:00.000Z`),
  status: "CONFIRMED",
  notes: null,
  created_at: new Date(),
  updated_at: new Date(),
}

describe("MRW-015: Appointment Creation API — behavior", () => {
  let POST: (req: Request) => Promise<NextResponse>

  beforeAll(async () => {
    // Dynamically import after mocks are set up
    const mod = await import("@/app/api/appointments/route")
    POST = mod.POST as typeof POST
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── 401 Unauthorized ──────────────────────────────────────────────────────

  it("returns 401 when user is not authenticated", async () => {
    mockRequireRole.mockResolvedValueOnce(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    )

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(401)
  })

  // ── 400 Validation failures ───────────────────────────────────────────────

  it("returns 400 when doctorId is missing", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, doctorId: undefined }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when specialization_id is missing", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, specialization_id: undefined }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when date is missing", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, date: undefined }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when startTime is missing", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, startTime: undefined }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when date is in the past", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, date: "2020-01-01" }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when date format is invalid", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, date: "not-a-date" }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when startTime format is invalid", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const res = await POST(makeRequest({ ...VALID_BODY, startTime: "9am" }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 400 Doctor / slot validation ─────────────────────────────────────────

  it("returns 400 when doctor is not found", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(null)

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when doctor is inactive", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce({
      ...MOCK_DOCTOR,
      is_active: false,
    })

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when doctor has no schedule for the requested weekday", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce({
      ...MOCK_DOCTOR,
      schedules: [], // no schedule
    })

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 400 when the requested slot is not within the doctor schedule", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR)

    // "23:00" is outside 09:00–17:00 window
    const res = await POST(makeRequest({ ...VALID_BODY, startTime: "23:00" }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 409 Conflict (double-booking) ─────────────────────────────────────────

  it("returns 409 when the slot is already booked", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR)

    // Transaction: re-check finds an existing appointment
    mockPrisma.$transaction.mockImplementationOnce(
      async (fn: (tx: typeof mockPrisma) => Promise<unknown>) => {
        return fn({
          ...mockPrisma,
          appointment: {
            ...mockPrisma.appointment,
            findFirst: jest.fn().mockResolvedValueOnce({ id: "existing-appt" }),
            create: jest.fn(),
          },
        })
      }
    )

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // Prisma unique constraint violation (P2002) also maps to 409
  it("returns 409 on Prisma unique constraint violation (P2002)", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR)

    const prismaError = Object.assign(new Error("Unique constraint failed"), {
      code: "P2002",
    })
    mockPrisma.$transaction.mockRejectedValueOnce(prismaError)

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 201 Happy path ────────────────────────────────────────────────────────

  it("returns 201 with created appointment on success", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR)

    mockPrisma.$transaction.mockImplementationOnce(
      async (fn: (tx: typeof mockPrisma) => Promise<unknown>) => {
        return fn({
          ...mockPrisma,
          appointment: {
            ...mockPrisma.appointment,
            findFirst: jest.fn().mockResolvedValueOnce(null), // slot is free
            create: jest.fn().mockResolvedValueOnce(MOCK_CREATED_APPOINTMENT),
          },
        })
      }
    )

    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.appointment).toBeDefined()
    expect(json.appointment.id).toBe("appt-001")
    expect(json.appointment.status).toBe("CONFIRMED")
  })

  it("creates appointment with correct patient_id from session", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR)

    const createMock = jest.fn().mockResolvedValueOnce(MOCK_CREATED_APPOINTMENT)

    mockPrisma.$transaction.mockImplementationOnce(
      async (fn: (tx: typeof mockPrisma) => Promise<unknown>) => {
        return fn({
          ...mockPrisma,
          appointment: {
            ...mockPrisma.appointment,
            findFirst: jest.fn().mockResolvedValueOnce(null),
            create: createMock,
          },
        })
      }
    )

    await POST(makeRequest(VALID_BODY))

    // The create call must include patient_id from the session
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          patient_id: "patient-001",
          doctor_id: "doctor-001",
          specialization_id: "spec-001",
          appointment_time: "09:00",
          status: "CONFIRMED",
        }),
      })
    )
  })

  it("computes end_datetime correctly (start + slot_duration_minutes)", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.doctor.findUnique.mockResolvedValueOnce(MOCK_DOCTOR) // 30-min slots

    const createMock = jest.fn().mockResolvedValueOnce(MOCK_CREATED_APPOINTMENT)

    mockPrisma.$transaction.mockImplementationOnce(
      async (fn: (tx: typeof mockPrisma) => Promise<unknown>) => {
        return fn({
          ...mockPrisma,
          appointment: {
            ...mockPrisma.appointment,
            findFirst: jest.fn().mockResolvedValueOnce(null),
            create: createMock,
          },
        })
      }
    )

    await POST(makeRequest(VALID_BODY))

    const callData = createMock.mock.calls[0][0].data
    const startDt: Date = callData.start_datetime
    const endDt: Date = callData.end_datetime

    expect(endDt.getTime() - startDt.getTime()).toBe(30 * 60 * 1000)
  })

  it("returns 400 for invalid JSON body", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)

    const req = new Request("http://localhost/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid json",
    })

    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
