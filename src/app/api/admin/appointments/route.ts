import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

const VALID_STATUSES = ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]

export async function GET(request: Request) {
  // requireRole returns 401 Unauthorized when not authenticated, 403 Forbidden when wrong role
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") ?? ""
  const doctorId = searchParams.get("doctor_id") ?? ""
  const dateFrom = searchParams.get("date_from") ?? ""
  const dateTo = searchParams.get("date_to") ?? ""
  const filter = searchParams.get("filter") ?? "all"

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {}

  // Quick date filters
  if (filter === "today") {
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setUTCDate(today.getUTCDate() + 1)
    where.appointment_date = { gte: today, lt: tomorrow }
  } else if (filter === "upcoming") {
    where.start_datetime = { gte: new Date() }
  }

  // Status filter
  if (status && VALID_STATUSES.includes(status)) {
    where.status = status
  }

  // Doctor filter
  if (doctorId) {
    where.doctor_id = doctorId
  }

  // Date range filter
  if (dateFrom || dateTo) {
    where.appointment_date = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    }
  }

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { start_datetime: "desc" },
    take: 100,
    include: {
      doctor: { select: { id: true, full_name: true } },
      patient: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ appointments }, { status: 200 })
}
