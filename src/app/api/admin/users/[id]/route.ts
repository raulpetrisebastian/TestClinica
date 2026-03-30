import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"

interface RouteContext {
  params: { id: string }
}

/**
 * DELETE /api/admin/users/[id]
 *
 * Soft-deletes a user by setting deleted_at = now().
 * Also cancels all future CONFIRMED appointments for that user.
 * Admin cannot delete their own account via this endpoint.
 */
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result
  const session = result!

  const { id } = params

  // Prevent admin from deleting their own account via this interface
  if (session.user.id === id) {
    return NextResponse.json(
      { error: "You cannot delete your own account." },
      { status: 400 }
    )
  }

  // Check the user exists and is not already soft-deleted
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, deleted_at: true },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 })
  }

  if (user.deleted_at) {
    return NextResponse.json(
      { error: "User is already deleted." },
      { status: 400 }
    )
  }

  const now = new Date()

  // Cancel future appointments and soft-delete user in a transaction
  await prisma.$transaction([
    // Cancel all future CONFIRMED appointments for this patient
    prisma.appointment.updateMany({
      where: {
        patient_id: id,
        status: "CONFIRMED",
        start_datetime: { gt: now },
      },
      data: { status: "CANCELLED" },
    }),
    // Soft-delete the user (AD-004)
    prisma.user.update({
      where: { id },
      data: { deleted_at: now },
    }),
  ])

  return NextResponse.json(
    { success: true, message: "User deleted successfully." },
    { status: 200 }
  )
}
