import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { prisma } from "@/lib/db"
import { validateRegister } from "@/lib/validators/register"

export async function POST(request: Request) {
  let body: Record<string, unknown>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // Server-side validation: required fields, email format, password min 8 chars, passwords match
  const validation = validateRegister(body)
  if (!validation.success) {
    return NextResponse.json(
      { error: "Validation failed", errors: validation.errors },
      { status: 400 }
    )
  }

  const full_name = (body.full_name as string).trim()
  const email = (body.email as string).trim().toLowerCase()
  const password = body.password as string
  const phone =
    typeof body.phone === "string" && body.phone.trim()
      ? body.phone.trim()
      : undefined
  const date_of_birth =
    typeof body.date_of_birth === "string" && body.date_of_birth.trim()
      ? new Date(body.date_of_birth.trim())
      : undefined

  // Check for duplicate email
  const existing = await prisma.user.findUnique({
    where: { email },
  })

  if (existing) {
    return NextResponse.json(
      { error: "Email already exists. Please use a different email or log in." },
      { status: 409 }
    )
  }

  // Hash password
  const password_hash = await hash(password, 12)

  // Create user with PATIENT role
  await prisma.user.create({
    data: {
      full_name,
      email,
      password_hash,
      phone,
      date_of_birth,
      role: "PATIENT",
    },
  })

  return NextResponse.json(
    { message: "Account created successfully. Please log in." },
    { status: 201 }
  )
}
