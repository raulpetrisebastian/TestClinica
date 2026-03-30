import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getAvailableSlots } from "@/lib/availability"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  const doctorId = searchParams.get("doctorId")
  const dateParam = searchParams.get("date")

  // ── Validate required params ──────────────────────────────────────────────

  if (!doctorId || !dateParam) {
    return NextResponse.json(
      { error: "Missing required query params: doctorId and date" },
      { status: 400 }
    )
  }

  // ── Validate and parse date ───────────────────────────────────────────────

  // Accept only YYYY-MM-DD format; parse as UTC midnight
  const dateMs = Date.parse(dateParam)
  if (isNaN(dateMs)) {
    return NextResponse.json(
      { error: "Invalid date format. Expected YYYY-MM-DD" },
      { status: 400 }
    )
  }

  const date = new Date(dateMs)

  // Reject past dates — compare UTC calendar days
  const todayUtc = new Date()
  const todayMidnightUtc = Date.UTC(
    todayUtc.getUTCFullYear(),
    todayUtc.getUTCMonth(),
    todayUtc.getUTCDate()
  )
  const requestedMidnightUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  )

  if (requestedMidnightUtc < todayMidnightUtc) {
    return NextResponse.json(
      { error: "Date must not be in the past" },
      { status: 400 }
    )
  }

  // ── Verify doctor exists ──────────────────────────────────────────────────

  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true },
  })

  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
  }

  // ── Fetch available slots ─────────────────────────────────────────────────

  const slots = await getAvailableSlots(doctorId, date)

  return NextResponse.json({ slots }, { status: 200 })
}
