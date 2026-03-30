"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"

interface Specialization {
  id: string
  name: string
}

interface FormData {
  full_name: string
  email: string
  phone: string
  specialization_id: string
  bio: string
  photo_url: string
  consultation_price: string
  is_active: boolean
}

const WEEKDAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const

type Weekday = (typeof WEEKDAYS)[number]

interface ScheduleEntry {
  id: string
  weekday: Weekday
  start_time: string
  end_time: string
  slot_duration_minutes: number
  is_active: boolean
}

interface ScheduleFormEntry {
  weekday: Weekday
  start_time: string
  end_time: string
  slot_duration_minutes: string
  is_active: boolean
}

const defaultScheduleForm: ScheduleFormEntry = {
  weekday: "MONDAY",
  start_time: "09:00",
  end_time: "17:00",
  slot_duration_minutes: "30",
  is_active: true,
}

export default function EditDoctorPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const doctorId = params.id

  const [form, setForm] = useState<FormData>({
    full_name: "",
    email: "",
    phone: "",
    specialization_id: "",
    bio: "",
    photo_url: "",
    consultation_price: "",
    is_active: true,
  })
  const [specializations, setSpecializations] = useState<Specialization[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")
  const [fetchError, setFetchError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [deleting, setDeleting] = useState(false)

  // Schedule state
  const [schedules, setSchedules] = useState<ScheduleEntry[]>([])
  const [scheduleForm, setScheduleForm] = useState<ScheduleFormEntry>(defaultScheduleForm)
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({})
  const [scheduleSubmitError, setScheduleSubmitError] = useState("")
  const [scheduleSaving, setScheduleSaving] = useState(false)
  const [scheduleDeleteError, setScheduleDeleteError] = useState("")

  const loadSchedules = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}/schedule`)
      if (res.ok) {
        const data = await res.json()
        setSchedules(data.schedules ?? [])
      }
    } catch {
      // non-fatal: schedule section shows empty list
    }
  }, [doctorId])

  const loadDoctor = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}`)
      if (!res.ok) {
        setFetchError("Doctor not found.")
        return
      }
      const data = await res.json()
      const d = data.doctor
      setForm({
        full_name: d.full_name ?? "",
        email: d.email ?? "",
        phone: d.phone ?? "",
        specialization_id: d.specialization_id ?? "",
        bio: d.bio ?? "",
        photo_url: d.photo_url ?? "",
        consultation_price: d.consultation_price?.toString() ?? "",
        is_active: d.is_active ?? true,
      })
    } catch {
      setFetchError("Failed to load doctor data.")
    } finally {
      setFetching(false)
    }
  }, [doctorId])

  useEffect(() => {
    loadDoctor()
    loadSchedules()
    // Fetch specializations for the dropdown
    fetch("/api/specializations")
      .then((res) => res.json())
      .then((data) => {
        if (data.specializations) setSpecializations(data.specializations)
      })
      .catch(() => {})
  }, [loadDoctor, loadSchedules])

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      setForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }))
    } else {
      setForm((prev) => ({ ...prev, [name]: value }))
    }
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError("")
    setLoading(true)

    const payload = {
      ...form,
      consultation_price: Number(form.consultation_price),
    }

    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors)
        } else {
          setSubmitError(data.error ?? "An error occurred. Please try again.")
        }
        return
      }

      router.push("/admin/doctors")
    } catch {
      setSubmitError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this doctor? This action cannot be undone.")) {
      return
    }
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const data = await res.json()
        setSubmitError(data.error ?? "Failed to delete doctor.")
        return
      }
      router.push("/admin/doctors")
    } catch {
      setSubmitError("Network error. Please try again.")
    } finally {
      setDeleting(false)
    }
  }

  function handleScheduleFormChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      setScheduleForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }))
    } else {
      setScheduleForm((prev) => ({ ...prev, [name]: value }))
    }
    if (scheduleErrors[name]) {
      setScheduleErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  async function handleScheduleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setScheduleSubmitError("")
    setScheduleErrors({})
    setScheduleSaving(true)

    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekday: scheduleForm.weekday,
          start_time: scheduleForm.start_time,
          end_time: scheduleForm.end_time,
          slot_duration_minutes: Number(scheduleForm.slot_duration_minutes),
          is_active: scheduleForm.is_active,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.errors) {
          setScheduleErrors(data.errors)
        } else {
          setScheduleSubmitError(data.error ?? "An error occurred. Please try again.")
        }
        return
      }

      // Reload schedules after save
      await loadSchedules()
      setScheduleForm(defaultScheduleForm)
    } catch {
      setScheduleSubmitError("Network error. Please try again.")
    } finally {
      setScheduleSaving(false)
    }
  }

  async function handleScheduleDelete(scheduleId: string) {
    if (!confirm("Delete this schedule entry?")) return
    setScheduleDeleteError("")
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}/schedule`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: scheduleId }),
      })
      if (!res.ok) {
        const data = await res.json()
        setScheduleDeleteError(data.error ?? "Failed to delete schedule entry.")
        return
      }
      await loadSchedules()
    } catch {
      setScheduleDeleteError("Network error. Please try again.")
    }
  }

  async function handleScheduleToggle(entry: ScheduleEntry) {
    try {
      await fetch(`/api/admin/doctors/${doctorId}/schedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, is_active: !entry.is_active }),
      })
      await loadSchedules()
    } catch {
      // non-fatal
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading doctor data...</p>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-red-600 mb-4">{fetchError}</p>
          <Link href="/admin/doctors" className="text-sm text-primary hover:underline">
            Back to Doctor Management
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* ── Breadcrumb ───────────────────────────────────────────────────── */}
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href="/admin/doctors" className="hover:text-foreground">
            Doctor Management
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">Edit Doctor</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-8">
          Edit Doctor
        </h1>

        {submitError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* full_name */}
          <div>
            <label
              htmlFor="full_name"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              value={form.full_name}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                errors.full_name ? "border-red-500" : "border-border"
              }`}
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-red-600">{errors.full_name}</p>
            )}
          </div>

          {/* email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                errors.email ? "border-red-500" : "border-border"
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          {/* phone */}
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Phone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {/* specialization_id */}
          <div>
            <label
              htmlFor="specialization_id"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Specialization <span className="text-red-500">*</span>
            </label>
            {specializations.length > 0 ? (
              <select
                id="specialization_id"
                name="specialization_id"
                value={form.specialization_id}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                  errors.specialization_id ? "border-red-500" : "border-border"
                }`}
              >
                <option value="">Select a specialization</option>
                {specializations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="specialization_id"
                name="specialization_id"
                type="text"
                value={form.specialization_id}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                  errors.specialization_id ? "border-red-500" : "border-border"
                }`}
              />
            )}
            {errors.specialization_id && (
              <p className="mt-1 text-xs text-red-600">
                {errors.specialization_id}
              </p>
            )}
          </div>

          {/* bio */}
          <div>
            <label
              htmlFor="bio"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Bio <span className="text-red-500">*</span>
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={4}
              value={form.bio}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 resize-y ${
                errors.bio ? "border-red-500" : "border-border"
              }`}
            />
            {errors.bio && (
              <p className="mt-1 text-xs text-red-600">{errors.bio}</p>
            )}
          </div>

          {/* photo_url */}
          <div>
            <label
              htmlFor="photo_url"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Photo URL <span className="text-red-500">*</span>
            </label>
            <input
              id="photo_url"
              name="photo_url"
              type="url"
              value={form.photo_url}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                errors.photo_url ? "border-red-500" : "border-border"
              }`}
            />
            {errors.photo_url && (
              <p className="mt-1 text-xs text-red-600">{errors.photo_url}</p>
            )}
          </div>

          {/* consultation_price */}
          <div>
            <label
              htmlFor="consultation_price"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Consultation Price (USD) <span className="text-red-500">*</span>
            </label>
            <input
              id="consultation_price"
              name="consultation_price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.consultation_price}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                errors.consultation_price ? "border-red-500" : "border-border"
              }`}
            />
            {errors.consultation_price && (
              <p className="mt-1 text-xs text-red-600">
                {errors.consultation_price}
              </p>
            )}
          </div>

          {/* is_active */}
          <div className="flex items-center gap-3">
            <input
              id="is_active"
              name="is_active"
              type="checkbox"
              checked={form.is_active}
              onChange={handleChange}
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
            />
            <label
              htmlFor="is_active"
              className="text-sm font-medium text-foreground"
            >
              Active (visible to patients)
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <Link
              href="/admin/doctors"
              className="rounded-lg border border-border px-6 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>

        {/* ── Weekly Schedule Management ──────────────────────────────────────── */}
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            Weekly Schedule Management
          </h2>

          {/* Existing schedule entries */}
          {schedules.length > 0 && (
            <div className="mb-6 space-y-2">
              {scheduleDeleteError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 mb-3">
                  {scheduleDeleteError}
                </div>
              )}
              {schedules.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-sm"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-medium w-24">{entry.weekday}</span>
                    <span className="text-muted-foreground">
                      {entry.start_time} – {entry.end_time}
                    </span>
                    <span className="text-muted-foreground">
                      {entry.slot_duration_minutes} min slots
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleScheduleToggle(entry)}
                      className={`text-xs px-2 py-1 rounded ${
                        entry.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {entry.is_active ? "Active" : "Inactive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScheduleDelete(entry.id)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add / overwrite schedule entry form */}
          <div className="rounded-lg border border-border p-5">
            <h3 className="text-sm font-medium text-foreground mb-4">
              Add / Update Schedule Entry
            </h3>

            {scheduleSubmitError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {scheduleSubmitError}
              </div>
            )}

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              {/* weekday */}
              <div>
                <label
                  htmlFor="sched_weekday"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Day of Week
                </label>
                <select
                  id="sched_weekday"
                  name="weekday"
                  value={scheduleForm.weekday}
                  onChange={handleScheduleFormChange}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                    scheduleErrors.weekday ? "border-red-500" : "border-border"
                  }`}
                >
                  {WEEKDAYS.map((day) => (
                    <option key={day} value={day}>
                      {day.charAt(0) + day.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
                {scheduleErrors.weekday && (
                  <p className="mt-1 text-xs text-red-600">{scheduleErrors.weekday}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* start_time */}
                <div>
                  <label
                    htmlFor="sched_start_time"
                    className="block text-sm font-medium text-foreground mb-1"
                  >
                    Start Time (HH:mm)
                  </label>
                  <input
                    id="sched_start_time"
                    name="start_time"
                    type="time"
                    value={scheduleForm.start_time}
                    onChange={handleScheduleFormChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                      scheduleErrors.start_time ? "border-red-500" : "border-border"
                    }`}
                  />
                  {scheduleErrors.start_time && (
                    <p className="mt-1 text-xs text-red-600">{scheduleErrors.start_time}</p>
                  )}
                </div>

                {/* end_time */}
                <div>
                  <label
                    htmlFor="sched_end_time"
                    className="block text-sm font-medium text-foreground mb-1"
                  >
                    End Time (HH:mm)
                  </label>
                  <input
                    id="sched_end_time"
                    name="end_time"
                    type="time"
                    value={scheduleForm.end_time}
                    onChange={handleScheduleFormChange}
                    className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                      scheduleErrors.end_time ? "border-red-500" : "border-border"
                    }`}
                  />
                  {scheduleErrors.end_time && (
                    <p className="mt-1 text-xs text-red-600">{scheduleErrors.end_time}</p>
                  )}
                </div>
              </div>

              {/* slot_duration_minutes */}
              <div>
                <label
                  htmlFor="sched_slot_duration_minutes"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Slot Duration (minutes)
                </label>
                <input
                  id="sched_slot_duration_minutes"
                  name="slot_duration_minutes"
                  type="number"
                  min="5"
                  step="5"
                  value={scheduleForm.slot_duration_minutes}
                  onChange={handleScheduleFormChange}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
                    scheduleErrors.slot_duration_minutes ? "border-red-500" : "border-border"
                  }`}
                />
                {scheduleErrors.slot_duration_minutes && (
                  <p className="mt-1 text-xs text-red-600">{scheduleErrors.slot_duration_minutes}</p>
                )}
              </div>

              {/* is_active (schedule entry) */}
              <div className="flex items-center gap-3">
                <input
                  id="sched_is_active"
                  name="is_active"
                  type="checkbox"
                  checked={scheduleForm.is_active}
                  onChange={handleScheduleFormChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                />
                <label
                  htmlFor="sched_is_active"
                  className="text-sm font-medium text-foreground"
                >
                  Active
                </label>
              </div>

              <button
                type="submit"
                disabled={scheduleSaving}
                className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {scheduleSaving ? "Saving..." : "Save Schedule Entry"}
              </button>
            </form>
          </div>
        </section>

        {/* ── Danger Zone ──────────────────────────────────────────────────────── */}
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            Danger Zone
          </h2>
          <div className="rounded-lg border border-red-200 bg-red-50 p-5">
            <p className="text-sm text-red-700 mb-4">
              Deleting a doctor will permanently remove their profile and all
              associated schedule entries. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {deleting ? "Deleting..." : "Delete Doctor"}
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
