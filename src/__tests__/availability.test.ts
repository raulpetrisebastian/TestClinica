import {
  computeSlots,
  generateTimeSlots,
  weekdayFromDate,
  isSlotBooked,
  type SlotInput,
  type BookedSlot,
} from "@/lib/availability"

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeSchedule(
  overrides: Partial<SlotInput> = {}
): SlotInput {
  return {
    weekday: "MONDAY",
    start_time: "09:00",
    end_time: "11:00",
    slot_duration_minutes: 30,
    is_active: true,
    ...overrides,
  }
}

function makeBooked(appointment_time: string): BookedSlot {
  return { appointment_time }
}

// ─── MRW-012: Availability Engine ────────────────────────────────────────────

describe("MRW-012: Availability Engine", () => {
  // ── weekdayFromDate ─────────────────────────────────────────────────────

  describe("weekdayFromDate", () => {
    it("returns MONDAY for a Monday date", () => {
      // 2025-01-06 is a Monday
      expect(weekdayFromDate(new Date("2025-01-06"))).toBe("MONDAY")
    })

    it("returns TUESDAY for a Tuesday date", () => {
      // 2025-01-07 is a Tuesday
      expect(weekdayFromDate(new Date("2025-01-07"))).toBe("TUESDAY")
    })

    it("returns WEDNESDAY for a Wednesday date", () => {
      expect(weekdayFromDate(new Date("2025-01-08"))).toBe("WEDNESDAY")
    })

    it("returns THURSDAY for a Thursday date", () => {
      expect(weekdayFromDate(new Date("2025-01-09"))).toBe("THURSDAY")
    })

    it("returns FRIDAY for a Friday date", () => {
      expect(weekdayFromDate(new Date("2025-01-10"))).toBe("FRIDAY")
    })

    it("returns SATURDAY for a Saturday date", () => {
      expect(weekdayFromDate(new Date("2025-01-11"))).toBe("SATURDAY")
    })

    it("returns SUNDAY for a Sunday date", () => {
      expect(weekdayFromDate(new Date("2025-01-12"))).toBe("SUNDAY")
    })
  })

  // ── generateTimeSlots ───────────────────────────────────────────────────

  describe("generateTimeSlots", () => {
    it("generates correct slots for 09:00–11:00 with 30-min duration", () => {
      const slots = generateTimeSlots("09:00", "11:00", 30)
      expect(slots).toEqual(["09:00", "09:30", "10:00", "10:30"])
    })

    it("generates correct slots for 08:00–09:00 with 30-min duration", () => {
      const slots = generateTimeSlots("08:00", "09:00", 30)
      expect(slots).toEqual(["08:00", "08:30"])
    })

    it("generates correct slots for 09:00–10:00 with 60-min duration", () => {
      const slots = generateTimeSlots("09:00", "10:00", 60)
      expect(slots).toEqual(["09:00"])
    })

    it("generates correct slots for 09:00–11:00 with 60-min duration", () => {
      const slots = generateTimeSlots("09:00", "11:00", 60)
      expect(slots).toEqual(["09:00", "10:00"])
    })

    it("generates correct slots for 09:00–10:30 with 45-min duration", () => {
      // 09:00 + 45 min = 09:45; 09:45 + 45 min = 10:30 (not included, equals end)
      const slots = generateTimeSlots("09:00", "10:30", 45)
      expect(slots).toEqual(["09:00", "09:45"])
    })

    it("returns empty array when start equals end", () => {
      const slots = generateTimeSlots("09:00", "09:00", 30)
      expect(slots).toEqual([])
    })

    it("returns empty array when start is after end", () => {
      const slots = generateTimeSlots("11:00", "09:00", 30)
      expect(slots).toEqual([])
    })

    it("uses 30 minutes as default slot duration", () => {
      const slots = generateTimeSlots("09:00", "10:00")
      expect(slots).toEqual(["09:00", "09:30"])
    })

    it("does not include a slot that would overflow beyond end_time", () => {
      // 09:00 + 30 = 09:30; 09:30 + 30 = 10:00 = end, excluded
      // 09:30 is the last slot (it ends at 10:00)
      const slots = generateTimeSlots("09:00", "10:00", 30)
      expect(slots).toEqual(["09:00", "09:30"])
      // The slot 09:30 ENDS at 10:00, which equals end_time, so it's valid
      // The slot 10:00 would END at 10:30 > 10:00, so it's excluded
    })
  })

  // ── isSlotBooked ────────────────────────────────────────────────────────

  describe("isSlotBooked", () => {
    it("returns true when slot time matches a booked appointment_time", () => {
      const booked: BookedSlot[] = [makeBooked("09:00"), makeBooked("10:00")]
      expect(isSlotBooked("09:00", booked)).toBe(true)
    })

    it("returns false when slot time has no matching appointment", () => {
      const booked: BookedSlot[] = [makeBooked("09:00"), makeBooked("10:00")]
      expect(isSlotBooked("09:30", booked)).toBe(false)
    })

    it("returns false for empty booked list", () => {
      expect(isSlotBooked("09:00", [])).toBe(false)
    })
  })

  // ── computeSlots ────────────────────────────────────────────────────────

  describe("computeSlots", () => {
    // The Monday date used for tests
    const monday = new Date("2025-01-06")

    it("returns all available slots when nothing is booked", () => {
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "11:00" })
      const result = computeSlots(schedule, [], monday)
      expect(result).toEqual(["09:00", "09:30", "10:00", "10:30"])
    })

    it("excludes booked (confirmed) appointment slots", () => {
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "11:00" })
      const booked: BookedSlot[] = [makeBooked("09:30"), makeBooked("10:30")]
      const result = computeSlots(schedule, booked, monday)
      expect(result).toEqual(["09:00", "10:00"])
    })

    it("returns empty array when all slots are booked", () => {
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "10:00" })
      const booked: BookedSlot[] = [makeBooked("09:00"), makeBooked("09:30")]
      const result = computeSlots(schedule, booked, monday)
      expect(result).toEqual([])
    })

    it("returns empty array for inactive schedule", () => {
      const schedule = makeSchedule({ is_active: false })
      const result = computeSlots(schedule, [], monday)
      expect(result).toEqual([])
    })

    it("returns empty array when weekday does not match", () => {
      // schedule is TUESDAY but date is MONDAY
      const schedule = makeSchedule({ weekday: "TUESDAY", start_time: "09:00", end_time: "11:00" })
      const result = computeSlots(schedule, [], monday)
      expect(result).toEqual([])
    })

    it("excludes past slots when requesting today's date", () => {
      // Today is Monday 2025-01-06, current time is 09:45
      const today = new Date("2025-01-06T09:45:00.000Z")
      // now = 09:45 UTC; slots 09:00 and 09:30 are past, 10:00+ are future
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "11:00" })
      const result = computeSlots(schedule, [], today, today)
      expect(result).not.toContain("09:00")
      expect(result).not.toContain("09:30")
      expect(result).toContain("10:00")
      expect(result).toContain("10:30")
    })

    it("does not exclude past slots when date is a future date", () => {
      // Requesting slots for a future Monday; now is a different (earlier) day
      const futureMon = new Date("2025-01-13") // next Monday
      const now = new Date("2025-01-06T10:00:00.000Z") // today is Monday 2025-01-06
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "11:00" })
      const result = computeSlots(schedule, [], futureMon, now)
      expect(result).toEqual(["09:00", "09:30", "10:00", "10:30"])
    })

    it("excludes slots that are exactly at or before now when today", () => {
      // now = 09:30 exactly (slot start = 09:30 is at the boundary)
      const today = new Date("2025-01-06T09:30:00.000Z")
      const schedule = makeSchedule({ weekday: "MONDAY", start_time: "09:00", end_time: "11:00" })
      const result = computeSlots(schedule, [], today, today)
      // 09:00 is past (< 09:30), 09:30 is at now boundary (excluded), 10:00+ future
      expect(result).not.toContain("09:00")
      expect(result).not.toContain("09:30")
      expect(result).toContain("10:00")
      expect(result).toContain("10:30")
    })

    it("respects custom slot_duration_minutes from schedule", () => {
      const schedule = makeSchedule({
        weekday: "MONDAY",
        start_time: "09:00",
        end_time: "11:00",
        slot_duration_minutes: 60,
      })
      const result = computeSlots(schedule, [], monday)
      expect(result).toEqual(["09:00", "10:00"])
    })

    it("handles null schedule (no schedule for that doctor/day)", () => {
      const result = computeSlots(null, [], monday)
      expect(result).toEqual([])
    })

    it("handles undefined schedule gracefully", () => {
      const result = computeSlots(undefined, [], monday)
      expect(result).toEqual([])
    })
  })

  // ── edge cases ───────────────────────────────────────────────────────────

  describe("edge cases", () => {
    it("handles schedule with zero-duration slots gracefully (returns empty)", () => {
      const schedule = makeSchedule({ slot_duration_minutes: 0 })
      const result = computeSlots(schedule, [], new Date("2025-01-06"))
      expect(result).toEqual([])
    })

    it("handles a full day schedule (08:00–17:00, 30 min)", () => {
      const schedule = makeSchedule({
        weekday: "MONDAY",
        start_time: "08:00",
        end_time: "17:00",
        slot_duration_minutes: 30,
      })
      const result = computeSlots(schedule, [], new Date("2025-01-06"))
      // (17:00 - 08:00) / 0.5h = 18 slots
      expect(result).toHaveLength(18)
      expect(result[0]).toBe("08:00")
      expect(result[result.length - 1]).toBe("16:30")
    })
  })
})
