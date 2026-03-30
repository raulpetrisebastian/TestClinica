/**
 * MRW-019: Patient Cancel Appointment
 *
 * Tests for PATCH /api/patient/appointments/[id]/cancel
 *
 * Strategy:
 * - Static (structural) tests: verify file exists and contains required patterns
 * - Behavioral tests: mock prisma + requireRole and exercise the route handler directly
 */

import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const routePath = path.join(
  root,
  "src/app/api/patient/appointments/[id]/cancel/route.ts"
)
const pagePath = path.join(root, "src/app/patient/appointments/page.tsx")

// ─── Static / structural tests ───────────────────────────────────────────────

describe("MRW-019: Patient Cancel Appointment — structure", () => {
  it("has route file at src/app/api/patient/appointments/[id]/cancel/route.ts", () => {
    expect(fs.existsSync(routePath)).toBe(true)
  })

  describe("route source code", () => {
    let src: string

    beforeAll(() => {
      src = fs.readFileSync(routePath, "utf-8")
    })

    it("exports a PATCH handler", () => {
      expect(src).toMatch(/export\s+async\s+function\s+PATCH/)
    })

    it("uses requireRole to enforce PATIENT access", () => {
      expect(src).toMatch(/requireRole/)
      expect(src).toMatch(/PATIENT/)
    })

    it("uses prisma to find the appointment", () => {
      expect(src).toMatch(/prisma\.appointment\.findUnique|prisma\.appointment\.findFirst/)
    })

    it("uses prisma to update appointment status to CANCELLED", () => {
      expect(src).toMatch(/prisma\.appointment\.update/)
      expect(src).toMatch(/CANCELLED/)
    })

    it("returns 404 when appointment is not found", () => {
      expect(src).toMatch(/404/)
    })

    it("returns 403 when patient is not the owner", () => {
      expect(src).toMatch(/403/)
    })

    it("returns 422 when appointment cannot be cancelled (already CANCELLED or COMPLETED)", () => {
      expect(src).toMatch(/422/)
    })

    it("returns 200 on successful cancellation", () => {
      expect(src).toMatch(/200/)
    })

    it("imports prisma from @/lib/db", () => {
      expect(src).toMatch(/from.*@\/lib\/db/)
    })

    it("imports NextResponse from next/server", () => {
      expect(src).toMatch(/NextResponse/)
    })

    it("imports requireRole from @/lib/rbac", () => {
      expect(src).toMatch(/from.*@\/lib\/rbac/)
    })

    it("checks patient_id ownership", () => {
      expect(src).toMatch(/patient_id/)
    })

    it("only allows CONFIRMED or PENDING status to be cancelled", () => {
      expect(src).toMatch(/CONFIRMED|PENDING/)
    })

    it("returns 422 when appointment is in the past (future-only enforcement)", () => {
      // Route must check start_datetime <= now and reject with 422
      expect(src).toMatch(/start_datetime|past|future/)
      expect(src).toMatch(/422/)
    })
  })

  describe("CancelAppointmentButton component", () => {
    const buttonPath = path.join(
      root,
      "src/components/patient/CancelAppointmentButton.tsx"
    )
    let btnSrc: string

    beforeAll(() => {
      btnSrc = fs.readFileSync(buttonPath, "utf-8")
    })

    it("has CancelAppointmentButton file at expected path", () => {
      expect(fs.existsSync(buttonPath)).toBe(true)
    })

    it("shows a success message after cancellation (success toast/notification)", () => {
      // Must have some form of success state/message shown to the user
      expect(btnSrc).toMatch(/success|cancelled|Success|Cancelled/)
    })

    it("uses window.confirm for confirmation dialog", () => {
      expect(btnSrc).toMatch(/window\.confirm|confirm\(/)
    })

    it("calls router.refresh after success", () => {
      expect(btnSrc).toMatch(/router\.refresh/)
    })
  })

  describe("Appointments page cancel button (MRW-019)", () => {
    let content: string

    beforeAll(() => {
      content = fs.readFileSync(pagePath, "utf-8")
    })

    it("has a cancel form or button (not a plain Link)", () => {
      // Should use a form or button that calls the API, not a plain <Link>
      // The old placeholder was a <Link href={`/api/patient/appointments/${appt.id}/cancel`}>
      // After MRW-019 it should be a <form> or <button> or Client Component with fetch/action
      expect(content).toMatch(/<form|CancelAppointmentButton|cancelAppointment|\/cancel/)
    })

    it("references the cancel API endpoint", () => {
      expect(content).toMatch(/\/api\/patient\/appointments.*cancel|cancel/)
    })
  })
})

// ─── Behavioral tests (mock prisma + auth) ───────────────────────────────────

jest.mock("@/lib/db", () => ({
  prisma: {
    appointment: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}))

jest.mock("@/lib/rbac", () => ({
  requireRole: jest.fn(),
}))

jest.mock("@/lib/auth/helpers", () => ({
  getServerAuthSession: jest.fn(),
}))

import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

const mockRequireRole = requireRole as jest.MockedFunction<typeof requireRole>
const mockPrisma = prisma as {
  appointment: { findUnique: jest.Mock; update: jest.Mock }
}

const patientSession = {
  user: {
    id: "patient-001",
    role: "PATIENT" as const,
    email: "patient@test.com",
    name: "Test Patient",
  },
  expires: "2099-01-01",
}

function makeRequest(): Request {
  return new Request(
    "http://localhost/api/patient/appointments/appt-001/cancel",
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    }
  )
}

const MOCK_CONFIRMED_APPOINTMENT = {
  id: "appt-001",
  patient_id: "patient-001",
  doctor_id: "doctor-001",
  specialization_id: "spec-001",
  appointment_date: new Date("2027-06-15"),
  appointment_time: "10:00",
  start_datetime: new Date("2027-06-15T10:00:00.000Z"),
  end_datetime: new Date("2027-06-15T10:30:00.000Z"),
  status: "CONFIRMED",
  notes: null,
  created_at: new Date(),
  updated_at: new Date(),
}

const MOCK_CANCELLED_APPOINTMENT = {
  ...MOCK_CONFIRMED_APPOINTMENT,
  status: "CANCELLED",
}

const MOCK_COMPLETED_APPOINTMENT = {
  ...MOCK_CONFIRMED_APPOINTMENT,
  status: "COMPLETED",
}

describe("MRW-019: Patient Cancel Appointment — behavior", () => {
  let PATCH: (
    req: Request,
    ctx: { params: { id: string } }
  ) => Promise<NextResponse>

  beforeAll(async () => {
    const mod = await import(
      "@/app/api/patient/appointments/[id]/cancel/route"
    )
    PATCH = mod.PATCH as typeof PATCH
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── 401 Unauthorized ──────────────────────────────────────────────────────

  it("returns 401 when user is not authenticated", async () => {
    mockRequireRole.mockResolvedValueOnce(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    )

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(401)
  })

  // ── 404 Not found ─────────────────────────────────────────────────────────

  it("returns 404 when appointment does not exist", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(null)

    const res = await PATCH(makeRequest(), { params: { id: "nonexistent" } })
    expect(res.status).toBe(404)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 403 Forbidden (not the owner) ─────────────────────────────────────────

  it("returns 403 when the appointment belongs to another patient", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce({
      ...MOCK_CONFIRMED_APPOINTMENT,
      patient_id: "other-patient-999",
    })

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(403)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 422 Unprocessable (already cancelled or completed) ────────────────────

  it("returns 422 when appointment is already CANCELLED", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(
      MOCK_CANCELLED_APPOINTMENT
    )

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  it("returns 422 when appointment is COMPLETED", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(
      MOCK_COMPLETED_APPOINTMENT
    )

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.error).toBeDefined()
  })

  // ── 200 Happy path ────────────────────────────────────────────────────────

  it("returns 200 with updated appointment on success", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(
      MOCK_CONFIRMED_APPOINTMENT
    )
    mockPrisma.appointment.update.mockResolvedValueOnce({
      ...MOCK_CONFIRMED_APPOINTMENT,
      status: "CANCELLED",
    })

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.appointment).toBeDefined()
    expect(json.appointment.status).toBe("CANCELLED")
  })

  it("calls prisma.appointment.update with status CANCELLED", async () => {
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(
      MOCK_CONFIRMED_APPOINTMENT
    )
    mockPrisma.appointment.update.mockResolvedValueOnce({
      ...MOCK_CONFIRMED_APPOINTMENT,
      status: "CANCELLED",
    })

    await PATCH(makeRequest(), { params: { id: "appt-001" } })

    expect(mockPrisma.appointment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "appt-001" },
        data: expect.objectContaining({ status: "CANCELLED" }),
      })
    )
  })

  it("only cancels the appointment owned by the authenticated patient", async () => {
    // This confirms ownership check happens before update
    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(
      MOCK_CONFIRMED_APPOINTMENT // patient_id: "patient-001" matches session
    )
    mockPrisma.appointment.update.mockResolvedValueOnce({
      ...MOCK_CONFIRMED_APPOINTMENT,
      status: "CANCELLED",
    })

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(200)
    // update should only be called once (ownership verified)
    expect(mockPrisma.appointment.update).toHaveBeenCalledTimes(1)
  })

  // ── 422 Past appointment (future-only enforcement) ────────────────────────

  it("returns 422 when appointment is in the past", async () => {
    const pastDate = new Date("2020-01-01T10:00:00.000Z") // clearly in the past
    const pastAppointment = {
      ...MOCK_CONFIRMED_APPOINTMENT,
      start_datetime: pastDate,
      appointment_date: pastDate,
    }

    mockRequireRole.mockResolvedValueOnce(patientSession as never)
    mockPrisma.appointment.findUnique.mockResolvedValueOnce(pastAppointment)

    const res = await PATCH(makeRequest(), { params: { id: "appt-001" } })
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.error).toBeDefined()
    // update should NOT be called
    expect(mockPrisma.appointment.update).not.toHaveBeenCalled()
  })
})
