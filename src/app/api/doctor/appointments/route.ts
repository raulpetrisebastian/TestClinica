import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

export async function GET(request: Request) {
  // requireRole returns 401 Unauthorized when not authenticated, 403 Forbidden when wrong role
  const result = await requireRole("DOCTOR")
  if (result instanceof NextResponse) return result

  const session = result!

  // Resolve the doctor record for the logged-in user (AD-001)
  const doctor = await prisma.doctor.findUnique({
    where: { user_id: session.user.id },
  })

  if (!doctor) {
    return NextResponse.json(
      { error: "Doctor record not found for this user" },
      { status: 404 }
    )
  }

  const { searchParams } = new URL(request.url)
  const filter = searchParams.get("filter") ?? "all"

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {
    // Always filter to this doctor's appointments only
    doctor_id: doctor.id,
  }

  if (filter === "today") {
    const today = new Date()
    today.setUTCHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setUTCDate(today.getUTCDate() + 1)
    where.appointment_date = { gte: today, lt: tomorrow }
  } else if (filter === "upcoming") {
    where.start_datetime = { gte: new Date() }
  }

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { start_datetime: "asc" },
    take: 100,
    include: {
      patient: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ appointments }, { status: 200 })
}
