import { Weekday } from "@prisma/client"
import { prisma } from "@/lib/db"

// ─── Types ────────────────────────────────────────────────────────────────────

/** The schedule data required to compute slots. */
export interface SlotInput {
  weekday: Weekday
  start_time: string // HH:mm in UTC
  end_time: string // HH:mm in UTC
  slot_duration_minutes: number
  is_active: boolean
}

/** Minimal appointment data needed to mark slots as booked. */
export interface BookedSlot {
  appointment_time: string // HH:mm
}

/** A computed available time slot. */
export type TimeSlot = string // HH:mm

// ─── Weekday mapping ─────────────────────────────────────────────────────────

const UTC_DAY_TO_WEEKDAY: Weekday[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
]

/**
 * Returns the Weekday enum value for the given date's UTC day of week.
 * All schedules and times are stored in UTC per project constraints.
 */
export function weekdayFromDate(date: Date): Weekday {
  return UTC_DAY_TO_WEEKDAY[date.getUTCDay()]
}

// ─── Slot generation ─────────────────────────────────────────────────────────

/**
 * Converts an HH:mm string to total minutes from midnight.
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

/**
 * Converts total minutes from midnight back to HH:mm string.
 */
function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

/**
 * Generates all time slot start times (HH:mm) within [start_time, end_time)
 * using the given duration. A slot is included only if it fully fits before end_time.
 *
 * @param start_time - HH:mm start of availability window
 * @param end_time   - HH:mm end of availability window (exclusive)
 * @param slotDuration - duration of each slot in minutes (default 30)
 */
export function generateTimeSlots(
  start_time: string,
  end_time: string,
  slotDuration: number = 30
): TimeSlot[] {
  if (slotDuration <= 0) return []

  const startMinutes = timeToMinutes(start_time)
  const endMinutes = timeToMinutes(end_time)

  if (startMinutes >= endMinutes) return []

  const slots: TimeSlot[] = []
  let current = startMinutes

  while (current + slotDuration <= endMinutes) {
    slots.push(minutesToTime(current))
    current += slotDuration
  }

  return slots
}

// ─── Booking check ────────────────────────────────────────────────────────────

/**
 * Returns true if the given slot time matches any booked appointment_time.
 */
export function isSlotBooked(slotTime: string, booked: BookedSlot[]): boolean {
  return booked.some((b) => b.appointment_time === slotTime)
}

// ─── Core computation ─────────────────────────────────────────────────────────

/**
 * Pure function that computes available time slots given a schedule and booked appointments.
 *
 * @param schedule  - DoctorSchedule data (or null/undefined if no schedule exists)
 * @param booked    - Array of booked appointment times for this doctor on this date
 * @param date      - The requested date (UTC)
 * @param now       - Current datetime for past-slot filtering (defaults to new Date())
 *                    Only applied when date is today (same UTC calendar date as now)
 */
export function computeSlots(
  schedule: SlotInput | null | undefined,
  booked: BookedSlot[],
  date: Date,
  now: Date = new Date()
): TimeSlot[] {
  if (!schedule || !schedule.is_active) return []

  // Only include slots for the matching weekday
  const requestedWeekday = weekdayFromDate(date)
  if (schedule.weekday !== requestedWeekday) return []

  // Generate all theoretical slots from the schedule window
  const allSlots = generateTimeSlots(
    schedule.start_time,
    schedule.end_time,
    schedule.slot_duration_minutes
  )

  // Determine if we need to filter past slots (only for today)
  const isToday = isSameUTCDay(date, now)
  const nowMinutes = now.getUTCHours() * 60 + now.getUTCMinutes()

  return allSlots.filter((slot) => {
    // Exclude already-booked confirmed appointments
    if (isSlotBooked(slot, booked)) return false

    // Exclude past slots only when the date is today
    if (isToday && timeToMinutes(slot) <= nowMinutes) return false

    return true
  })
}

/**
 * Returns true if two dates fall on the same UTC calendar day.
 */
function isSameUTCDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  )
}

// ─── Public API (DB-backed) ───────────────────────────────────────────────────

/**
 * Fetches doctor schedule and booked appointments from the DB, then computes
 * available time slots for the given doctor and date.
 *
 * - Returns empty array if doctor is inactive or has no schedule for the weekday.
 * - Excludes slots already booked with CONFIRMED status.
 * - Excludes past slots when requesting today's date.
 *
 * @param doctorId - Doctor primary key
 * @param date     - Requested appointment date (UTC)
 */
export async function getAvailableSlots(
  doctorId: string,
  date: Date
): Promise<TimeSlot[]> {
  const weekday = weekdayFromDate(date)

  // Fetch doctor and their schedule for the requested weekday in a single query
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: {
      is_active: true,
      schedules: {
        where: { weekday, is_active: true },
        take: 1,
      },
    },
  })

  // Doctor not found or inactive
  if (!doctor || !doctor.is_active) return []

  // No schedule for this weekday
  const schedule = doctor.schedules[0] ?? null
  if (!schedule) return []

  // Fetch confirmed appointments for this doctor on this date
  const appointments = await prisma.appointment.findMany({
    where: {
      doctor_id: doctorId,
      appointment_date: date,
      status: "CONFIRMED",
    },
    select: {
      appointment_time: true,
    },
  })

  return computeSlots(schedule, appointments, date)
}
