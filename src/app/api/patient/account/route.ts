import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

export async function DELETE(request: Request) {
  const result = await requireRole("PATIENT")
  if (result instanceof NextResponse) return result
  const session = result!

  let body: Record<string, unknown>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (body.confirmation !== "DELETE") {
    return NextResponse.json(
      { error: 'Confirmation required. Send { "confirmation": "DELETE" } to proceed.' },
      { status: 400 }
    )
  }

  const userId = session.user.id
  const now = new Date()

  // Cancel all future CONFIRMED appointments for this patient
  await prisma.appointment.updateMany({
    where: {
      patient_id: userId,
      status: "CONFIRMED",
      start_datetime: { gt: now },
    },
    data: {
      status: "CANCELLED",
    },
  })

  // Soft-delete the user by setting deleted_at
  await prisma.user.update({
    where: { id: userId },
    data: { deleted_at: now },
  })

  return NextResponse.json({ message: "Account deleted successfully" }, { status: 200 })
}
