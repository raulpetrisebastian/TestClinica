import Link from "next/link"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"
import AppointmentsClient from "./AppointmentsClient"

export const metadata = {
  title: "Appointment Management | Admin",
  description: "View and manage all clinic appointments.",
}

interface SearchParams {
  filter?: string
  status?: string
  doctor_id?: string
  date_from?: string
  date_to?: string
}

export default async function AdminAppointmentsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  // Server-side auth guard (AD-016)
  const session = await getServerAuthSession()
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login")
  }

  const filter = searchParams.filter ?? "all"
  const statusFilter = searchParams.status ?? ""
  const doctorIdFilter = searchParams.doctor_id ?? ""
  const dateFrom = searchParams.date_from ?? ""
  const dateTo = searchParams.date_to ?? ""

  // ── Build where clause ───────────────────────────────────────────────────
  const now = new Date()
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setUTCDate(today.getUTCDate() + 1)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {}

  if (filter === "today") {
    where.appointment_date = { gte: today, lt: tomorrow }
  } else if (filter === "upcoming") {
    where.start_datetime = { gte: now }
  }

  if (statusFilter) {
    where.status = statusFilter
  }

  if (doctorIdFilter) {
    where.doctor_id = doctorIdFilter
  }

  if (dateFrom || dateTo) {
    where.appointment_date = {
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    }
  }

  // ── Fetch appointments ───────────────────────────────────────────────────
  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { start_datetime: "desc" },
    take: 50,
    include: {
      doctor: { select: { id: true, full_name: true } },
      patient: { select: { id: true, full_name: true } },
      specialization: { select: { id: true, name: true } },
    },
  })

  // ── Fetch doctors list for filter dropdown ───────────────────────────────
  const doctors = await prisma.doctor.findMany({
    where: { is_active: true },
    select: { id: true, full_name: true },
    orderBy: { full_name: "asc" },
  })

  // ── Status badge colours ─────────────────────────────────────────────────
  const statusColors: Record<string, string> = {
    CONFIRMED: "bg-blue-100 text-blue-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-green-100 text-green-800",
    NO_SHOW: "bg-gray-100 text-gray-800",
  }

  const navLinks = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/users", label: "User Management" },
    { href: "/admin/doctors", label: "Doctor Management" },
    { href: "/admin/appointments", label: "Appointment Management" },
  ]

  const filterLinks = [
    { label: "Today", value: "today" },
    { label: "Upcoming", value: "upcoming" },
    { label: "All", value: "all" },
  ]

  const allStatuses = ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]

  // Serialise appointments so they can be passed to the client component
  const serialisedAppointments = appointments.map((appt) => ({
    id: appt.id,
    appointment_date: appt.appointment_date.toISOString().slice(0, 10),
    appointment_time: appt.appointment_time,
    status: appt.status,
    notes: appt.notes ?? null,
    doctor: appt.doctor,
    patient: appt.patient,
    specialization: appt.specialization,
  }))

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
              Appointment Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View, filter, and manage all clinic appointments.
            </p>
          </div>

          {/* ── Quick date filters ──────────────────────────────────────── */}
          <div className="mb-4 flex flex-wrap gap-2">
            {filterLinks.map((fl) => (
              <Link
                key={fl.value}
                href={`/admin/appointments?filter=${fl.value}${statusFilter ? `&status=${statusFilter}` : ""}${doctorIdFilter ? `&doctor_id=${doctorIdFilter}` : ""}`}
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

          {/* ── Status filter bar ───────────────────────────────────────── */}
          <div className="mb-4 flex flex-wrap gap-2">
            <Link
              href={`/admin/appointments?filter=${filter}${doctorIdFilter ? `&doctor_id=${doctorIdFilter}` : ""}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                !statusFilter
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-muted"
              }`}
            >
              All Statuses
            </Link>
            {allStatuses.map((s) => (
              <Link
                key={s}
                href={`/admin/appointments?filter=${filter}&status=${s}${doctorIdFilter ? `&doctor_id=${doctorIdFilter}` : ""}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                  statusFilter === s
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-muted"
                }`}
              >
                {s}
              </Link>
            ))}
          </div>

          {/* ── Doctor filter ────────────────────────────────────────────── */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-muted-foreground">Doctor:</span>
              <Link
                href={`/admin/appointments?filter=${filter}${statusFilter ? `&status=${statusFilter}` : ""}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                  !doctorIdFilter
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-muted"
                }`}
              >
                All Doctors
              </Link>
              {doctors.map((doc) => (
                <Link
                  key={doc.id}
                  href={`/admin/appointments?filter=${filter}&doctor_id=${doc.id}${statusFilter ? `&status=${statusFilter}` : ""}`}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                    doctorIdFilter === doc.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {doc.full_name}
                </Link>
              ))}
            </div>
          </div>

          {/* ── Appointments table (interactive) ─────────────────────────── */}
          {/* AppointmentsClient provides status update and Delete appointment button with confirmation */}
          <AppointmentsClient
            appointments={serialisedAppointments}
            statusColors={statusColors}
          />
        </main>
      </div>
    </div>
  )
}
