"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface CancelAppointmentButtonProps {
  appointmentId: string
}

export default function CancelAppointmentButton({
  appointmentId,
}: CancelAppointmentButtonProps) {
  const router = useRouter()
  const [isCancelling, setIsCancelling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleCancel() {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment? This cannot be undone."
    )
    if (!confirmed) return

    setIsCancelling(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/patient/appointments/${appointmentId}/cancel`,
        { method: "PATCH" }
      )

      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setError(json.error ?? "Failed to cancel appointment.")
        return
      }

      setSuccess(true)
      router.refresh()
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleCancel}
        disabled={isCancelling}
        className="text-sm font-medium text-destructive hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
        type="button"
      >
        {isCancelling ? "Cancelling…" : "Cancel"}
      </button>
      {error && (
        <p className="mt-1 text-xs text-destructive">{error}</p>
      )}
      {success && (
        <p className="mt-1 text-xs text-green-600">Appointment cancelled successfully.</p>
      )}
    </div>
  )
}
