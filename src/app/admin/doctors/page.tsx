import Link from "next/link"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"

export const metadata = {
  title: "Doctor Management | Admin",
  description: "Manage clinic doctors — add, edit, toggle status.",
}

export default async function AdminDoctorsPage() {
  const session = await getServerAuthSession()
  if (!session || session.user.role !== "ADMIN") {
    redirect("/login")
  }

  const doctors = await prisma.doctor.findMany({
    orderBy: { full_name: "asc" },
    include: {
      specialization: { select: { id: true, name: true } },
    },
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row">
        {/* ── Sidebar navigation ──────────────────────────────────────────── */}
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card">
          <div className="p-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
              Admin Panel
            </h2>
            <nav className="space-y-1">
              <Link
                href="/admin/dashboard"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/users"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                User Management
              </Link>
              <Link
                href="/admin/doctors"
                className="block rounded-lg px-3 py-2 text-sm font-medium bg-primary text-primary-foreground transition-colors"
              >
                Doctor Management
              </Link>
              <Link
                href="/admin/appointments"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Appointment Management
              </Link>
            </nav>
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────────────────── */}
        <main className="flex-1 p-6 md:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Doctor Management
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {doctors.length} doctor{doctors.length !== 1 ? "s" : ""} registered
              </p>
            </div>
            <Link
              href="/admin/doctors/new"
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              + Add Doctor
            </Link>
          </div>

          {/* ── Doctors table ───────────────────────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            {doctors.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                <p className="text-sm">No doctors found.</p>
                <Link
                  href="/admin/doctors/new"
                  className="mt-4 inline-block text-sm font-medium text-primary underline"
                >
                  Add the first doctor
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Specialization
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Price
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map((doctor) => (
                      <tr
                        key={doctor.id}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {doctor.full_name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {doctor.specialization.name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          ${Number(doctor.consultation_price).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              doctor.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {doctor.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/doctors/${doctor.id}/edit`}
                            className="text-sm font-medium text-primary hover:underline mr-4"
                          >
                            Edit
                          </Link>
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
