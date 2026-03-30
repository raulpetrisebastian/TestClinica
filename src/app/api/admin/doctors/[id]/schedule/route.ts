import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

const VALID_WEEKDAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const

type Weekday = (typeof VALID_WEEKDAYS)[number]

interface RouteContext {
  params: { id: string }
}

function isValidWeekday(value: unknown): value is Weekday {
  return typeof value === "string" && (VALID_WEEKDAYS as readonly string[]).includes(value)
}

function isValidTime(value: unknown): value is string {
  if (typeof value !== "string") return false
  return /^\d{2}:\d{2}$/.test(value)
}

function validateScheduleBody(body: Record<string, unknown>, partial = false) {
  const errors: Record<string, string> = {}

  if (!partial || body.weekday !== undefined) {
    if (!isValidWeekday(body.weekday)) {
      errors.weekday = "weekday must be one of MONDAY–SUNDAY"
    }
  }

  if (!partial || body.start_time !== undefined) {
    if (!isValidTime(body.start_time)) {
      errors.start_time = "start_time must be HH:mm"
    }
  }

  if (!partial || body.end_time !== undefined) {
    if (!isValidTime(body.end_time)) {
      errors.end_time = "end_time must be HH:mm"
    }
  }

  if (body.slot_duration_minutes !== undefined) {
    const dur = Number(body.slot_duration_minutes)
    if (!Number.isInteger(dur) || dur < 5) {
      errors.slot_duration_minutes = "slot_duration_minutes must be an integer >= 5"
    }
  }

  return Object.keys(errors).length === 0
    ? { success: true }
    : { success: false, errors }
}

export async function GET(_request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  const schedules = await prisma.doctorSchedule.findMany({
    where: { doctor_id: params.id },
    orderBy: { weekday: "asc" },
  })

  return NextResponse.json({ schedules }, { status: 200 })
}

export async function POST(request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const validation = validateScheduleBody(body)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: (validation as { errors: Record<string, string> }).errors },
      { status: 400 }
    )
  }

  const weekday = body.weekday as Weekday
  const start_time = body.start_time as string
  const end_time = body.end_time as string
  const slot_duration_minutes =
    body.slot_duration_minutes !== undefined ? Number(body.slot_duration_minutes) : 30
  const is_active = typeof body.is_active === "boolean" ? body.is_active : true

  // Upsert: one schedule entry per doctor per weekday (AD-011)
  const schedule = await prisma.doctorSchedule.upsert({
    where: {
      doctor_id_weekday: {
        doctor_id: params.id,
        weekday,
      },
    },
    create: {
      doctor_id: params.id,
      weekday,
      start_time,
      end_time,
      slot_duration_minutes,
      is_active,
    },
    update: {
      start_time,
      end_time,
      slot_duration_minutes,
      is_active,
    },
  })

  return NextResponse.json({ schedule }, { status: 201 })
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // scheduleId must be provided
  const scheduleId = typeof body.id === "string" ? body.id : null
  if (!scheduleId) {
    return NextResponse.json({ error: "Schedule id is required" }, { status: 400 })
  }

  const validation = validateScheduleBody(body, true)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: (validation as { errors: Record<string, string> }).errors },
      { status: 400 }
    )
  }

  const existing = await prisma.doctorSchedule.findUnique({ where: { id: scheduleId } })
  if (!existing || existing.doctor_id !== params.id) {
    return NextResponse.json({ error: "Schedule not found" }, { status: 404 })
  }

  const data: Record<string, unknown> = {}
  if (isValidTime(body.start_time)) data.start_time = body.start_time
  if (isValidTime(body.end_time)) data.end_time = body.end_time
  if (body.slot_duration_minutes !== undefined) data.slot_duration_minutes = Number(body.slot_duration_minutes)
  if (typeof body.is_active === "boolean") data.is_active = body.is_active

  const schedule = await prisma.doctorSchedule.update({
    where: { id: scheduleId },
    data,
  })

  return NextResponse.json({ schedule }, { status: 200 })
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctor = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const scheduleId = typeof body.id === "string" ? body.id : null
  if (!scheduleId) {
    return NextResponse.json({ error: "Schedule id is required" }, { status: 400 })
  }

  const existing = await prisma.doctorSchedule.findUnique({ where: { id: scheduleId } })
  if (!existing || existing.doctor_id !== params.id) {
    return NextResponse.json({ error: "Schedule not found" }, { status: 404 })
  }

  await prisma.doctorSchedule.delete({ where: { id: scheduleId } })

  return NextResponse.json({ message: "Schedule deleted" }, { status: 200 })
}
