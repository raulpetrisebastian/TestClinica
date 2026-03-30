import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

const VALID_STATUSES = ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]

interface RouteContext {
  params: { id: string }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const { id } = params

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const status = body.status

  if (!status || typeof status !== "string" || !VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      {
        error: "Invalid status. Must be one of: CONFIRMED, CANCELLED, COMPLETED, NO_SHOW",
      },
      { status: 400 }
    )
  }

  // Check appointment exists
  const existing = await prisma.appointment.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
  }

  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status: status as "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW" },
    include: {
      doctor: { select: { id: true, full_name: true } },
      patient: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ appointment }, { status: 200 })
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  // requireRole returns 401 Unauthorized when not authenticated, 403 Forbidden when wrong role
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const { id } = params

  // Check appointment exists
  const existing = await prisma.appointment.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
  }

  // Deleting the appointment frees the time slot (no separate slot table per AD-002)
  await prisma.appointment.delete({ where: { id } })

  return NextResponse.json({ message: "Appointment deleted successfully" }, { status: 200 })
}
