import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"
import DoctorDashboardClient from "./DoctorDashboardClient"

export const metadata = {
  title: "Doctor Dashboard | Medical Clinic",
  description: "Your appointments and schedule overview.",
}

export default async function DoctorDashboardPage() {
  // Server-side auth guard — middleware already blocks non-DOCTORs at the edge,
  // but we double-check here for defense in depth (AD-016).
  const session = await getServerAuthSession()
  if (!session || session.user.role !== "DOCTOR") {
    redirect("/login")
  }

  // Resolve doctor record from the authenticated user (AD-001)
  const doctor = await prisma.doctor.findUnique({
    where: { user_id: session.user.id },
  })

  if (!doctor) {
    // A DOCTOR-role user with no doctor record is a misconfigured account
    redirect("/login")
  }

  // ── Today's date range ─────────────────────────────────────────────────────
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setUTCDate(today.getUTCDate() + 1)

  // ── Fetch today's appointments for this doctor only ────────────────────────
  const todayAppointments = await prisma.appointment.findMany({
    where: { doctor_id: doctor.id, appointment_date: { gte: today, lt: tomorrow } },
    orderBy: { start_datetime: "asc" },
    include: { patient: { select: { id: true, full_name: true } }, specialization: { select: { id: true, name: true } } },
  })

  // ── Count upcoming appointments for this doctor ────────────────────────────
  const now = new Date()
  const upcomingCount = await prisma.appointment.count({
    where: {
      doctor_id: doctor.id,
      start_datetime: { gte: now },
      status: "CONFIRMED",
    },
  })

  // Serialise Dates to ISO strings so they can cross the server/client boundary
  // (DECISION-30 pattern)
  const serialisedAppointments = todayAppointments.map((appt) => ({
    ...appt,
    appointment_date: appt.appointment_date.toISOString(),
    start_datetime: appt.start_datetime.toISOString(),
    end_datetime: appt.end_datetime.toISOString(),
    created_at: appt.created_at.toISOString(),
    updated_at: appt.updated_at.toISOString(),
  }))

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row">
        {/* ── Sidebar navigation ────────────────────────────────────────── */}
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card">
          <div className="p-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              Doctor Panel
            </h2>
            <nav className="space-y-1">
              <a
                href="/doctor/dashboard"
                className="block rounded-lg px-3 py-2 text-sm font-medium bg-primary text-primary-foreground transition-colors"
              >
                Dashboard
              </a>
              <a
                href="/doctor/appointments"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                All Appointments
              </a>
            </nav>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────────── */}
        <main className="flex-1 p-6 md:p-8">
          <DoctorDashboardClient
            todayAppointments={serialisedAppointments}
            upcomingCount={upcomingCount}
            doctorName={doctor.full_name}
          />
        </main>
      </div>
    </div>
  )
}
