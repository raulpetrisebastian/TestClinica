import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { requireRole } from "@/lib/rbac"
import { validateDoctor } from "@/lib/validators/doctor"

export async function GET() {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  const doctors = await prisma.doctor.findMany({
    orderBy: { full_name: "asc" },
    include: {
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ doctors }, { status: 200 })
}

export async function POST(request: Request) {
  const result = await requireRole("ADMIN")
  if (result instanceof NextResponse) return result

  let body: Record<string, unknown>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const validation = validateDoctor(body)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: validation.errors },
      { status: 400 }
    )
  }

  const full_name = (body.full_name as string).trim()
  const email = (body.email as string).trim()
  const phone =
    typeof body.phone === "string" && body.phone.trim()
      ? body.phone.trim()
      : null
  const specialization_id = (body.specialization_id as string).trim()
  const bio = (body.bio as string).trim()
  const photo_url = (body.photo_url as string).trim()
  const consultation_price = Number(body.consultation_price)
  const is_active =
    typeof body.is_active === "boolean" ? body.is_active : true

  const doctor = await prisma.doctor.create({
    data: {
      full_name,
      email,
      phone,
      specialization_id,
      bio,
      photo_url,
      consultation_price,
      is_active,
    },
    include: {
      specialization: { select: { id: true, name: true } },
    },
  })

  return NextResponse.json({ doctor }, { status: 201 })
}
