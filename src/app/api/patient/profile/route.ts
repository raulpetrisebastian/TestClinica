import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"
import { validateProfile } from "@/lib/validators/profile"

export async function GET() {
  const result = await requireRole("PATIENT")
  if (result instanceof NextResponse) return result
  const session = result!

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      full_name: true,
      email: true,
      phone: true,
      date_of_birth: true,
    },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  return NextResponse.json({ user }, { status: 200 })
}

export async function PATCH(request: Request) {
  const result = await requireRole("PATIENT")
  if (result instanceof NextResponse) return result
  const session = result!

  let body: Record<string, unknown>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const validation = validateProfile(body)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: validation.errors },
      { status: 400 }
    )
  }

  const full_name = (body.full_name as string).trim()
  const phone =
    typeof body.phone === "string" && body.phone.trim()
      ? body.phone.trim()
      : null
  const date_of_birth =
    typeof body.date_of_birth === "string" && body.date_of_birth.trim()
      ? new Date(body.date_of_birth.trim())
      : null
  const notes =
    typeof body.notes === "string" && body.notes.trim()
      ? body.notes.trim()
      : null

  const updatedUser = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      full_name,
      phone,
      date_of_birth,
      ...(notes !== null ? { notes } : {}),
    },
    select: {
      id: true,
      full_name: true,
      email: true,
      phone: true,
      date_of_birth: true,
    },
  })

  return NextResponse.json({ user: updatedUser }, { status: 200 })
}
