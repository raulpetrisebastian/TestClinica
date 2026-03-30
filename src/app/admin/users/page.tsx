import Link from "next/link"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import { getServerAuthSession } from "@/lib/auth/helpers"
import AdminUsersClient from "./AdminUsersClient"

export const metadata = {
  title: "User Management | Admin | Medical Clinic",
  description: "Manage clinic users: search, view, and delete user accounts.",
}

interface SearchParams {
  search?: string
  page?: string
}

const PAGE_SIZE = 20

export default async function AdminUsersPage({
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

  const search = searchParams.search?.trim() ?? ""
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10))
  const skip = (page - 1) * PAGE_SIZE

  const where = search
    ? {
        OR: [
          { full_name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {}

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { created_at: "desc" },
      take: PAGE_SIZE,
      skip,
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        created_at: true,
        deleted_at: true,
      },
    }),
    prisma.user.count({ where }),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const navLinks = [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/users", label: "User Management" },
    { href: "/admin/doctors", label: "Doctor Management" },
    { href: "/admin/appointments", label: "Appointment Management" },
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
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              User Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Search, view, and manage clinic user accounts.
            </p>
          </div>

          {/* ── Search bar ──────────────────────────────────────────────── */}
          <form method="GET" className="mb-6 flex gap-2">
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search by name or email..."
              className="flex-1 rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Search
            </button>
            {search && (
              <Link
                href="/admin/users"
                className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Clear
              </Link>
            )}
          </form>

          {/* ── Users summary ───────────────────────────────────────────── */}
          <p className="mb-4 text-sm text-muted-foreground">
            Showing {users.length} of {total} user{total !== 1 ? "s" : ""}
            {search ? ` matching "${search}"` : ""}
          </p>

          {/* ── Users table ─────────────────────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            {users.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <p className="text-sm">No users found.</p>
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
                        Email
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                        Created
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
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {user.full_name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              user.role === "ADMIN"
                                ? "bg-purple-100 text-purple-800"
                                : user.role === "DOCTOR"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-green-100 text-green-800"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {user.created_at.toISOString().slice(0, 10)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              user.deleted_at
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {user.deleted_at ? "Deleted" : "Active"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {user.id !== session.user.id && !user.deleted_at && (
                            <AdminUsersClient
                              userId={user.id}
                              userName={user.full_name}
                            />
                          )}
                          {user.id === session.user.id && (
                            <span className="text-xs text-muted-foreground italic">
                              (you)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Pagination ──────────────────────────────────────────────── */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/admin/users?${search ? `search=${encodeURIComponent(search)}&` : ""}page=${page - 1}`}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    Previous
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/users?${search ? `search=${encodeURIComponent(search)}&` : ""}page=${page + 1}`}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
