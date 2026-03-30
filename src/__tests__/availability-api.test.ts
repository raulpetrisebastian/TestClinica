/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * MRW-013: Availability API
 *
 * Tests for GET /api/availability
 *
 * Strategy: mock the availability engine module and prisma to keep tests fast
 * and focused on route-level behaviour (param validation, status codes, response shape).
 */

import { NextRequest } from "next/server"

// ─── Mock availability engine ─────────────────────────────────────────────────

jest.mock("@/lib/availability", () => ({
  getAvailableSlots: jest.fn(),
}))

// ─── Mock prisma ──────────────────────────────────────────────────────────────

jest.mock("@/lib/db", () => ({
  prisma: {
    doctor: {
      findUnique: jest.fn(),
    },
  },
}))

import { GET } from "@/app/api/availability/route"
import { getAvailableSlots } from "@/lib/availability"
import { prisma } from "@/lib/db"

const mockGetAvailableSlots = getAvailableSlots as jest.MockedFunction<
  typeof getAvailableSlots
>
const mockFindUnique = prisma.doctor.findUnique as jest.MockedFunction<
  typeof prisma.doctor.findUnique
>

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeRequest(params: Record<string, string> = {}): NextRequest {
  const url = new URL("http://localhost/api/availability")
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  return new NextRequest(url.toString())
}

// A future date that will never be in the past during test runs (year 2099)
const FUTURE_DATE = "2099-06-16"

// ─── MRW-013: Availability API ────────────────────────────────────────────────

describe("MRW-013: Availability API — GET /api/availability", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ── File structure ──────────────────────────────────────────────────────────

  describe("File structure", () => {
    it("has availability route at src/app/api/availability/route.ts", () => {
      const fs = require("fs")
      const path = require("path")
      const root = path.resolve(__dirname, "../..")
      expect(
        fs.existsSync(
          path.join(root, "src/app/api/availability/route.ts")
        )
      ).toBe(true)
    })

    it("exports a GET handler", () => {
      expect(typeof GET).toBe("function")
    })
  })

  // ── Missing params → 400 ────────────────────────────────────────────────────

  describe("Missing required params", () => {
    it("returns 400 when doctorId is missing", async () => {
      const req = makeRequest({ date: FUTURE_DATE })
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })

    it("returns 400 when date is missing", async () => {
      const req = makeRequest({ doctorId: "doc-1" })
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })

    it("returns 400 when both params are missing", async () => {
      const req = makeRequest()
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })
  })

  // ── Invalid date → 400 ──────────────────────────────────────────────────────

  describe("Invalid date param", () => {
    it("returns 400 for a non-date string", async () => {
      const req = makeRequest({ doctorId: "doc-1", date: "not-a-date" })
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })

    it("returns 400 for a date in the past", async () => {
      const req = makeRequest({ doctorId: "doc-1", date: "2000-01-01" })
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })

    it("returns 400 for an empty date string", async () => {
      const req = makeRequest({ doctorId: "doc-1", date: "" })
      const res = await GET(req)
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })
  })

  // ── Doctor not found → 404 ───────────────────────────────────────────────────

  describe("Doctor not found", () => {
    it("returns 404 when doctor does not exist in the database", async () => {
      mockFindUnique.mockResolvedValueOnce(null)

      const req = makeRequest({ doctorId: "unknown-doc", date: FUTURE_DATE })
      const res = await GET(req)
      expect(res.status).toBe(404)
      const body = await res.json()
      expect(body).toHaveProperty("error")
    })
  })

  // ── Happy path → 200 with slots ──────────────────────────────────────────────

  describe("Happy path", () => {
    it("returns 200 with available slots array when doctor exists and date is valid", async () => {
      mockFindUnique.mockResolvedValueOnce({ id: "doc-1" } as never)
      mockGetAvailableSlots.mockResolvedValueOnce(["09:00", "09:30", "10:00"])

      const req = makeRequest({ doctorId: "doc-1", date: FUTURE_DATE })
      const res = await GET(req)
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toEqual({ slots: ["09:00", "09:30", "10:00"] })
    })

    it("returns 200 with empty array for non-working days", async () => {
      mockFindUnique.mockResolvedValueOnce({ id: "doc-1" } as never)
      mockGetAvailableSlots.mockResolvedValueOnce([])

      const req = makeRequest({ doctorId: "doc-1", date: FUTURE_DATE })
      const res = await GET(req)
      expect(res.status).toBe(200)
      const body = await res.json()
      expect(body).toEqual({ slots: [] })
    })

    it("calls getAvailableSlots with doctorId and a Date object", async () => {
      mockFindUnique.mockResolvedValueOnce({ id: "doc-1" } as never)
      mockGetAvailableSlots.mockResolvedValueOnce(["14:00"])

      const req = makeRequest({ doctorId: "doc-1", date: FUTURE_DATE })
      await GET(req)

      expect(mockGetAvailableSlots).toHaveBeenCalledTimes(1)
      const [calledId, calledDate] = mockGetAvailableSlots.mock.calls[0]
      expect(calledId).toBe("doc-1")
      expect(calledDate).toBeInstanceOf(Date)
    })

    it("passes the correct UTC date to getAvailableSlots", async () => {
      mockFindUnique.mockResolvedValueOnce({ id: "doc-1" } as never)
      mockGetAvailableSlots.mockResolvedValueOnce([])

      const req = makeRequest({ doctorId: "doc-1", date: "2099-03-15" })
      await GET(req)

      const calledDate = mockGetAvailableSlots.mock.calls[0][1] as Date
      expect(calledDate.getUTCFullYear()).toBe(2099)
      expect(calledDate.getUTCMonth()).toBe(2) // March = 2 (0-indexed)
      expect(calledDate.getUTCDate()).toBe(15)
    })
  })

  // ── Route content checks ─────────────────────────────────────────────────────

  describe("Route content", () => {
    let routeContent: string

    beforeAll(() => {
      const fs = require("fs")
      const path = require("path")
      const root = path.resolve(__dirname, "../..")
      routeContent = fs.readFileSync(
        path.join(root, "src/app/api/availability/route.ts"),
        "utf-8"
      )
    })

    it("uses NextResponse from next/server", () => {
      expect(routeContent).toMatch(/NextResponse|next\/server/)
    })

    it("imports getAvailableSlots from availability lib", () => {
      expect(routeContent).toMatch(/getAvailableSlots/)
      expect(routeContent).toMatch(/@\/lib\/availability/)
    })

    it("imports prisma from lib/db", () => {
      expect(routeContent).toMatch(/from\s+["']@\/lib\/db["']/)
    })

    it("exports a GET function", () => {
      expect(routeContent).toMatch(
        /export\s+async\s+function\s+GET|export\s+\{\s*GET\s*\}/
      )
    })

    it("checks for doctorId query param", () => {
      expect(routeContent).toMatch(/doctorId/)
    })

    it("checks for date query param", () => {
      expect(routeContent).toMatch(/date/)
    })

    it("returns 400 status code", () => {
      expect(routeContent).toMatch(/400/)
    })

    it("returns 404 status code", () => {
      expect(routeContent).toMatch(/404/)
    })
  })
})
