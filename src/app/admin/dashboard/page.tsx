import Link from "next/link"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"

export const metadata = {
  title: "Admin Dashboard | Medical Clinic",
  description: "Admin overview: stats, appointments, and management links.",
}

interface SearchParams {
  filter?: string
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  // Server-side auth guard — middleware already blocks non-ADMINs at the edge,
  // but we double-check here for defense in depth (AD-016).
  const session = await getServerAuthSession()
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login")
  }

  const filter = searchParams.filter ?? "all"

  // ── Stat counts ────────────────────────────────────────────────────────────
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setUTCDate(today.getUTCDate() + 1)

  const [totalPatients, totalDoctors, totalAppointments, todayAppointments] =
    await Promise.all([
      prisma.user.count({ where: { role: "PATIENT", deleted_at: null } }),
      prisma.doctor.count({ where: { is_active: true } }),
      prisma.appointment.count(),
      prisma.appointment.count({
        where: {
          appointment_date: {
            gte: today,
            lt: tomorrow,
          },
        },
      }),
    ])

  // ── Recent / filtered appointments ────────────────────────────────────────
  const now = new Date()

  const appointmentWhere =
    filter === "today"
      ? { appointment_date: { gte: today, lt: tomorrow } }
      : filter === "upcoming"
        ? { start_datetime: { gte: now } }
        : {}

  const appointments = await prisma.appointment.findMany({
    where: appointmentWhere,
    orderBy: { start_datetime: "desc" },
    take: 20,
    include: {
      doctor: { select: { full_name: true } },
      patient: { select: { full_name: true } },
    },
  })

  // ── Stat card helper ──────────────────────────────────────────────────────
  const stats = [
    { label: "Total Patients", value: totalPatients, color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Total Doctors", value: totalDoctors, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { label: "Total Appointments", value: totalAppointments, color: "bg-violet-50 text-violet-700 border-violet-200" },
    { label: "Today's Appointments", value: todayAppointments, color: "bg-amber-50 text-amber-700 border-amber-200" },
  ]

  // ── Status badge colour ───────────────────────────────────────────────────
  const statusColors: Record<string, string> = {
    CONFIRMED: "bg-blue-100 text-blue-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-green-100 text-green-800",
    NO_SHOW: "bg-gray-100 text-gray-800",
  }

  const navLinks = [
    { href: "/admin/users", label: "User Management" },
    { href: "/admin/doctors", label: "Doctor Management" },
    { href: "/admin/appointments", label: "Appointment Management" },
  ]

  const filterLinks = [
    { label: "Today", value: "today" },
    { label: "Upcoming", value: "upcoming" },
    { label: "All", value: "all" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row">
        {/* ── Sidebar navigation ─────────────────────────────────────────── */}
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card">
          <div className="p-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              Admin Panel
            </h2>
            <nav className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* ── Main content ───────────────────────────────────────────────── */}
        <main className="flex-1 p-6 md:p-8">
          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome back, {session.user.name}. Here is today&apos;s summary.
            </p>
          </div>

          {/* ── Stats grid ──────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-xl border p-5 ${stat.color}`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* ── Quick filters ──────────────────────────────────────────── */}
          <div className="mb-6 flex flex-wrap gap-2">
            {filterLinks.map((fl) => (
              <Link
                key={fl.value}
                href={`/admin/dashboard?filter=${fl.value}`}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors border ${
                  filter === fl.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-muted"
                }`}
              >
                {fl.label}
              </Link>
            ))}
          </div>

          {/* ── Appointments list ──────────────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="text-base font-semibold text-foreground">
                {filter === "today"
                  ? "Today's Appointments"
                  : filter === "upcoming"
                    ? "Upcoming Appointments"
                    : "All Appointments"}
              </h2>
            </div>

            {appointments.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-sm">No appointments found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Doctor
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Patient
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Time
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => (
                      <tr
                        key={appt.id}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {appt.doctor.full_name}
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {appt.patient.full_name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {appt.appointment_date.toISOString().slice(0, 10)}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {appt.appointment_time}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[appt.status] ?? "bg-gray-100 text-gray-800"}`}
                          >
                            {appt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
