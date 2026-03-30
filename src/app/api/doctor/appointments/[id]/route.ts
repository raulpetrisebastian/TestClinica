import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

// Doctors may only transition a CONFIRMED appointment to COMPLETED or NO_SHOW
const DOCTOR_ALLOWED_STATUSES = ["COMPLETED", "NO_SHOW"]

interface RouteContext {
  params: { id: string }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

  const { id } = params

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const status = body.status

  if (
    !status ||
    typeof status !== "string" ||
    !DOCTOR_ALLOWED_STATUSES.includes(status)
  ) {
    return NextResponse.json(
      {
        error:
          "Invalid status. Doctors may only set: COMPLETED, NO_SHOW",
      },
      { status: 400 }
    )
  }

  // Check appointment exists and belongs to this doctor (server-side ownership check)
  const existing = await prisma.appointment.findUnique({ where: { id } })

  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
  }

  if (existing.doctor_id !== doctor.id) {
    return NextResponse.json(
      { error: "Forbidden: appointment does not belong to this doctor" },
      { status: 403 }
    )
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status: status as "COMPLETED" | "NO_SHOW" },
    include: {
      patient: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ appointment }, { status: 200 })
}
