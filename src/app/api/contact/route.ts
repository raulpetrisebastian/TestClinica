import { NextResponse } from "next/server"

interface ContactBody {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function POST(request: Request) {
  let body: ContactBody

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const name = typeof body.name === "string" ? body.name.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim() : ""
  const subject = typeof body.subject === "string" ? body.subject.trim() : ""
  const message = typeof body.message === "string" ? body.message.trim() : ""

  const errors: Record<string, string> = {}

  if (!name) errors.name = "Name is required"
  if (!email) {
    errors.email = "Email is required"
  } else if (!isValidEmail(email)) {
    errors.email = "Invalid email address"
  }
  if (!subject) errors.subject = "Subject is required"
  if (!message) errors.message = "Message is required"

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: "Validation failed", errors },
      { status: 400 }
    )
  }

  // In development, log to console. In production, integrate with email service.
  console.log("[Contact Form Submission]", { name, email, subject, message })

  return NextResponse.json(
    { message: "Message received. We will get back to you shortly." },
    { status: 200 }
  )
}
