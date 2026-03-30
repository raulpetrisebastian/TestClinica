import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"
import { generateTimeSlots, weekdayFromDate } from "@/lib/availability"
import { sendBookingConfirmation } from "@/lib/email"

// ─── Types ────────────────────────────────────────────────────────────────────

interface AppointmentBody {
  doctorId?: unknown
  specialization_id?: unknown
  date?: unknown
  startTime?: unknown
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns true if the string matches HH:mm format (00:00–23:59). */
function isValidTimeFormat(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

/** Returns true if the string matches YYYY-MM-DD and is a valid calendar date. */
function isValidDateFormat(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(value)
  return !isNaN(d.getTime())
}

/** Converts total minutes from midnight to HH:mm. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function minutesToTime(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

/** Converts HH:mm to total minutes from midnight. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

// ─── POST /api/appointments ───────────────────────────────────────────────────

export async function POST(request: Request) {
  // 1. Authenticate — PATIENT role required
  const result = await requireRole("PATIENT")
  if (result instanceof NextResponse) return result
  const session = result!

  // 2. Parse body
  let body: AppointmentBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // 3. Validate required fields are present and correct type
  const doctorId =
    typeof body.doctorId === "string" ? body.doctorId.trim() : ""
  const specializationId =
    typeof body.specialization_id === "string"
      ? body.specialization_id.trim()
      : ""
  const dateStr = typeof body.date === "string" ? body.date.trim() : ""
  const startTime =
    typeof body.startTime === "string" ? body.startTime.trim() : ""

  if (!doctorId) {
    return NextResponse.json(
      { error: "doctorId is required" },
      { status: 400 }
    )
  }
  if (!specializationId) {
    return NextResponse.json(
      { error: "specialization_id is required" },
      { status: 400 }
    )
  }
  if (!dateStr) {
    return NextResponse.json({ error: "date is required" }, { status: 400 })
  }
  if (!startTime) {
    return NextResponse.json(
      { error: "startTime is required" },
      { status: 400 }
    )
  }

  // 4. Validate formats
  if (!isValidDateFormat(dateStr)) {
    return NextResponse.json(
      { error: "date must be a valid date in YYYY-MM-DD format" },
      { status: 400 }
    )
  }
  if (!isValidTimeFormat(startTime)) {
    return NextResponse.json(
      { error: "startTime must be in HH:mm format" },
      { status: 400 }
    )
  }

  // 5. Validate date is not in the past (compare UTC calendar dates)
  const appointmentDate = new Date(dateStr)
  const todayUTC = new Date()
  todayUTC.setUTCHours(0, 0, 0, 0)
  if (appointmentDate < todayUTC) {
    return NextResponse.json(
      { error: "date must not be in the past" },
      { status: 400 }
    )
  }

  // 6. Fetch doctor with schedule for the requested weekday
  const weekday = weekdayFromDate(appointmentDate)
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: {
      id: true,
      is_active: true,
      specialization_id: true,
      schedules: {
        where: { weekday, is_active: true },
        take: 1,
      },
    },
  })

  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 400 })
  }
  if (!doctor.is_active) {
    return NextResponse.json({ error: "Doctor is not active" }, { status: 400 })
  }

  const schedule = doctor.schedules[0] ?? null
  if (!schedule) {
    return NextResponse.json(
      { error: "Doctor has no schedule for this day" },
      { status: 400 }
    )
  }

  // 7. Validate the requested slot is within the doctor's schedule
  const validSlots = generateTimeSlots(
    schedule.start_time,
    schedule.end_time,
    schedule.slot_duration_minutes
  )
  if (!validSlots.includes(startTime)) {
    return NextResponse.json(
      { error: "Requested time slot is not available for this doctor" },
      { status: 400 }
    )
  }

  // 8. Compute datetimes
  const startDatetime = new Date(`${dateStr}T${startTime}:00.000Z`)
  const endDatetime = new Date(
    startDatetime.getTime() + schedule.slot_duration_minutes * 60 * 1000
  )

  // 9. Create appointment inside a transaction (double-booking prevention)
  try {
    const appointment = await prisma.$transaction(async (tx) => {
      // Re-check inside transaction that the slot is still free
      const existing = await tx.appointment.findFirst({
        where: {
          doctor_id: doctorId,
          start_datetime: startDatetime,
          status: "CONFIRMED",
        },
      })

      if (existing) {
        // Throw a sentinel error — caught below and mapped to 409
        const err = new Error("Slot already booked")
        ;(err as NodeJS.ErrnoException & { code: string }).code = "SLOT_TAKEN"
        throw err
      }

      return tx.appointment.create({
        data: {
          patient_id: session.user.id,
          doctor_id: doctorId,
          specialization_id: specializationId,
          appointment_date: appointmentDate,
          appointment_time: startTime,
          start_datetime: startDatetime,
          end_datetime: endDatetime,
          status: "CONFIRMED",
        },
      })
    })

    // 10. Send booking confirmation email (graceful failure — booking succeeds even if email fails)
    try {
      const [patient, doctorWithSpec] = await Promise.all([
        prisma.user.findUnique({
          where: { id: session.user.id },
          select: { email: true, full_name: true },
        }),
        prisma.doctor.findUnique({
          where: { id: doctorId },
          select: {
            full_name: true,
            specialization: { select: { name: true } },
          },
        }),
      ])

      if (patient && doctorWithSpec) {
        await sendBookingConfirmation(appointment, patient, doctorWithSpec)
      }
    } catch (emailErr) {
      console.error("[Appointments] Failed to send booking confirmation email:", emailErr)
    }

    return NextResponse.json({ appointment }, { status: 201 })
  } catch (err: unknown) {
    // Double-booking: sentinel code from transaction re-check
    if (
      err instanceof Error &&
      (err as { code?: string }).code === "SLOT_TAKEN"
    ) {
      return NextResponse.json(
        { error: "This slot is already booked" },
        { status: 409 }
      )
    }

    // Double-booking: Prisma unique constraint violation
    if (
      err instanceof Error &&
      (err as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This slot is already booked" },
        { status: 409 }
      )
    }

    throw err
  }
}
