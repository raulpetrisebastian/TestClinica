import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"
import { validateDoctor } from "@/lib/validators/doctor"

interface RouteContext {
  params: { id: string }
}

export async function GET(_request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctor = await prisma.doctor.findUnique({
    where: { id: params.id },
    include: {
      specialization: { select: { id: true, name: true } },
    },
  })

  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  return NextResponse.json({ doctor }, { status: 200 })
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  let body: Record<string, unknown>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // Use partial validation for PATCH — only validate fields that are provided
  const validation = validateDoctor(body, true)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: validation.errors },
      { status: 400 }
    )
  }

  // Check doctor exists before updating
  const existing = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!existing) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  // Build the update payload from only provided fields
  const data: Record<string, unknown> = {}

  if (typeof body.full_name === "string") data.full_name = body.full_name.trim()
  if (typeof body.email === "string") data.email = body.email.trim()
  if (body.phone !== undefined)
    data.phone =
      typeof body.phone === "string" && body.phone.trim()
        ? body.phone.trim()
        : null
  if (typeof body.specialization_id === "string")
    data.specialization_id = body.specialization_id.trim()
  if (typeof body.bio === "string") data.bio = body.bio.trim()
  if (typeof body.photo_url === "string") data.photo_url = body.photo_url.trim()
  if (body.consultation_price !== undefined)
    data.consultation_price = Number(body.consultation_price)
  if (typeof body.is_active === "boolean") data.is_active = body.is_active

  const doctor = await prisma.doctor.update({
    where: { id: params.id },
    data,
    include: {
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ doctor }, { status: 200 })
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const existing = await prisma.doctor.findUnique({ where: { id: params.id } })
  if (!existing) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  await prisma.doctor.delete({ where: { id: params.id } })

  return NextResponse.json({ message: "Doctor deleted" }, { status: 200 })
}
