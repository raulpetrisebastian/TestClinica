"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface Patient {
  id: string
  full_name: string
}

interface Specialization {
  id: string
  name: string
}

interface Appointment {
  id: string
  start_datetime: string
  status: string
  notes: string | null
  patient: Patient
  specialization: Specialization
}

interface DoctorDashboardClientProps {
  todayAppointments: Appointment[]
  upcomingCount: number
  doctorName: string
}

const statusColors: Record<string, string> = {
  CONFIRMED: "bg-blue-100 text-blue-800",
  CANCELLED: "bg-red-100 text-red-800",
  COMPLETED: "bg-green-100 text-green-800",
  NO_SHOW: "bg-gray-100 text-gray-800",
}

export default function DoctorDashboardClient({
  todayAppointments,
  upcomingCount,
  doctorName,
}: DoctorDashboardClientProps) {
  const router = useRouter()
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleStatusUpdate(
    appointmentId: string,
    newStatus: "COMPLETED" | "NO_SHOW"
  ) {
    setUpdatingId(appointmentId)
    setError(null)

    try {
      const res = await fetch(`/api/doctor/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? "Failed to update appointment status")
        return
      }

      router.refresh()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div>
      {/* ── Welcome header ─────────────────────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          My Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back, {doctorName}. Here is your schedule for today.
        </p>
      </div>

      {/* ── Stat card: upcoming appointments count ─────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border p-5 bg-blue-50 text-blue-700 border-blue-200">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
            Today&apos;s Appointments
          </p>
          <p className="mt-2 text-3xl font-bold">{todayAppointments.length}</p>
        </div>
        <div className="rounded-xl border p-5 bg-violet-50 text-violet-700 border-violet-200">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
            Upcoming Appointments
          </p>
          <p className="mt-2 text-3xl font-bold">{upcomingCount}</p>
        </div>
      </div>

      {/* ── Error message ──────────────────────────────────────────────────── */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ── Today's appointment list ────────────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">
            Today&apos;s Appointments
          </h2>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            <p className="text-sm">No appointments scheduled for today.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Patient
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Specialization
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
                {todayAppointments.map((appt) => (
                  <tr
                    key={appt.id}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {appt.patient.full_name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(appt.start_datetime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {appt.specialization.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[appt.status] ?? "bg-gray-100 text-gray-800"}`}
                      >
                        {appt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {appt.status === "CONFIRMED" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              handleStatusUpdate(appt.id, "COMPLETED")
                            }
                            disabled={updatingId === appt.id}
                            className="rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                          >
                            {updatingId === appt.id ? "Saving…" : "Complete"}
                          </button>
                          <button
                            onClick={() =>
                              handleStatusUpdate(appt.id, "NO_SHOW")
                            }
                            disabled={updatingId === appt.id}
                            className="rounded-md bg-gray-500 px-3 py-1 text-xs font-medium text-white hover:bg-gray-600 disabled:opacity-50 transition-colors"
                          >
                            {updatingId === appt.id ? "Saving…" : "No Show"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
