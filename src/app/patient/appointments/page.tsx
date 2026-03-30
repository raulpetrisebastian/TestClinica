import Link from "next/link"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"
import CancelAppointmentButton from "@/components/patient/CancelAppointmentButton"

export const metadata = {
  title: "My Appointments | Patient",
  description: "View your upcoming and past appointments.",
}

// Status badge colour map — confirmed=green, cancelled=red, completed=blue, no_show=gray
const statusColors: Record<string, string> = {
  CONFIRMED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  COMPLETED: "bg-blue-100 text-blue-800",
  NO_SHOW: "bg-gray-100 text-gray-800",
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export default async function PatientAppointmentsPage() {
  // Server-side auth guard (AD-016)
  const session = await getServerAuthSession()
  if (!session || session.user.role !== "PATIENT") {
    redirect("/login")
  }

  const now = new Date()

  // ── Upcoming: CONFIRMED appointments in the future, ascending ─────────────
  const upcomingAppointments = await prisma.appointment.findMany({
    where: {
      patient_id: session.user.id,
      status: "CONFIRMED",
      start_datetime: { gte: now },
    },
    orderBy: { start_datetime: "asc" },
    include: {
      doctor: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  // ── Past: completed, cancelled, no-show, descending ───────────────────────
  const pastAppointments = await prisma.appointment.findMany({
    where: {
      patient_id: session.user.id,
      status: { in: ["COMPLETED", "CANCELLED", "NO_SHOW"] },
    },
    orderBy: { start_datetime: "desc" },
    include: {
      doctor: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 lg:px-8">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              My Appointments
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View and manage your upcoming and past appointments.
            </p>
          </div>
          <Link
            href="/patient/account"
            className="text-sm font-medium text-primary hover:underline"
          >
            My Account
          </Link>
        </div>

        {/* ── Upcoming Appointments ───────────────────────────────────────── */}
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            Upcoming Appointments
          </h2>

          {upcomingAppointments.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No upcoming appointments scheduled.
              </p>
              <Link
                href="/doctors"
                className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
              >
                Book an appointment
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-foreground">
                      Dr. {appt.doctor.full_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {appt.specialization.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(appt.appointment_date.toISOString().slice(0, 10))}
                      {" at "}
                      {appt.appointment_time}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[appt.status] ?? "bg-gray-100 text-gray-800"}`}
                    >
                      {appt.status}
                    </span>
                    <CancelAppointmentButton appointmentId={appt.id} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ── Past Appointments ──────────────────────────────────────────── */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            Past Appointments
          </h2>

          {pastAppointments.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No past appointments found.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pastAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-foreground">
                      Dr. {appt.doctor.full_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {appt.specialization.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(appt.appointment_date.toISOString().slice(0, 10))}
                      {" at "}
                      {appt.appointment_time}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[appt.status] ?? "bg-gray-100 text-gray-800"}`}
                  >
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
