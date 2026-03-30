"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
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

const initialForm: FormData = {
  full_name: "",
  email: "",
  phone: "",
  specialization_id: "",
  bio: "",
  photo_url: "",
  consultation_price: "",
  is_active: true,
}

export default function NewDoctorPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormData>(initialForm)
  const [specializations, setSpecializations] = useState<Specialization[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Fetch available specializations for the select dropdown
    fetch("/api/specializations")
      .then((res) => res.json())
      .then((data) => {
        if (data.specializations) setSpecializations(data.specializations)
      })
      .catch(() => {
        // Silently ignore; user can type specialization_id manually if needed
      })
  }, [])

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
    // Clear field-level error on change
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
      const res = await fetch("/api/admin/doctors", {
        method: "POST",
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

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* ── Breadcrumb ───────────────────────────────────────────────────── */}
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link href="/admin/doctors" className="hover:text-foreground">
            Doctor Management
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">Add Doctor</span>
        </nav>

        <h1 className="text-2xl font-bold tracking-tight text-foreground mb-8">
          Add New Doctor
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
              placeholder="Dr. Maria Garcia"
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
              placeholder="doctor@clinic.com"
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
              placeholder="+1-555-123-4567"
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
                placeholder="Specialization ID"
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
              placeholder="Brief biography and clinical experience..."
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
              placeholder="https://example.com/photo.jpg"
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
              placeholder="150.00"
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
              {loading ? "Saving..." : "Add Doctor"}
            </button>
            <Link
              href="/admin/doctors"
              className="rounded-lg border border-border px-6 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
