"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface AppointmentRow {
  id: string
  appointment_date: string
  appointment_time: string
  status: string
  notes: string | null
  doctor: { id: string; full_name: string }
  patient: { id: string; full_name: string }
  specialization: { id: string; name: string }
}

interface Props {
  appointments: AppointmentRow[]
  statusColors: Record<string, string>
}

const ALL_STATUSES = ["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]

export default function AppointmentsClient({ appointments, statusColors }: Props) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this appointment? This action cannot be undone."
    )
    if (!confirmed) return

    setDeleting(id)
    setError(null)

    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setError(body.error ?? "Failed to delete appointment.")
        return
      }

      router.refresh()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setDeleting(null)
    }
  }

  async function handleStatusChange(id: string, newStatus: string) {
    setUpdating(id)
    setError(null)

    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setError(body.error ?? "Failed to update appointment status.")
        return
      }

      router.refresh()
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Appointments
        </h2>
        <span className="text-sm text-muted-foreground">
          {appointments.length} result{appointments.length !== 1 ? "s" : ""}
        </span>
      </div>

      {error && (
        <div className="px-6 py-3 bg-red-50 border-b border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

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
                  Patient
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Doctor
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Specialization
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
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                  Actions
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
                    {appt.patient.full_name}
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {appt.doctor.full_name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {appt.specialization.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {appt.appointment_date}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {appt.appointment_time}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={appt.status}
                      disabled={updating === appt.id}
                      onChange={(e) => handleStatusChange(appt.id, e.target.value)}
                      className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                      aria-label="Update appointment status"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <span
                      className={`ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[appt.status] ?? "bg-gray-100 text-gray-800"}`}
                    >
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(appt.id)}
                      disabled={deleting === appt.id}
                      className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                    >
                      {deleting === appt.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
