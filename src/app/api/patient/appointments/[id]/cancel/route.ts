import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const result = await requireRole("PATIENT")
  if (result instanceof NextResponse) return result
  const session = result!

  const appointment = await prisma.appointment.findUnique({
    where: { id: params.id },
  })

  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 })
  }

  if (appointment.patient_id !== session.user.id) {
    return NextResponse.json(
      { error: "Forbidden: you do not own this appointment" },
      { status: 403 }
    )
  }

  const cancellableStatuses = ["CONFIRMED", "PENDING"] as const
  if (!cancellableStatuses.includes(appointment.status as (typeof cancellableStatuses)[number])) {
    return NextResponse.json(
      { error: "Appointment cannot be cancelled: it is already " + appointment.status },
      { status: 422 }
    )
  }

  if (appointment.start_datetime <= new Date()) {
    return NextResponse.json(
      { error: "Only future appointments can be cancelled" },
      { status: 422 }
    )
  }

  const updated = await prisma.appointment.update({
    where: { id: params.id },
    data: { status: "CANCELLED" },
  })

  return NextResponse.json({ appointment: updated }, { status: 200 })
}
