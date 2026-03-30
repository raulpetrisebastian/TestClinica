"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import DeleteAccountSection from "@/components/patient/DeleteAccountSection"

interface ProfileData {
  id: string
  full_name: string
  email: string
  phone: string | null
  date_of_birth: string | null
}

export default function PatientAccountPage() {
  useSession()

  const [full_name, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [date_of_birth, setDateOfBirth] = useState("")
  const [notes, setNotes] = useState("")

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/patient/profile")
        if (!response.ok) {
          setError("Failed to load profile data.")
          return
        }
        const data = await response.json()
        const profile: ProfileData = data.user
        setFullName(profile.full_name ?? "")
        setEmail(profile.email ?? "")
        setPhone(profile.phone ?? "")
        setDateOfBirth(
          profile.date_of_birth
            ? new Date(profile.date_of_birth).toISOString().split("T")[0]
            : ""
        )
      } catch {
        setError("An unexpected error occurred while loading your profile.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  function validateClient(): boolean {
    const errors: Record<string, string> = {}

    if (!full_name.trim()) {
      errors.full_name = "Full name is required"
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setFieldErrors({})

    if (!validateClient()) {
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch("/api/patient/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: full_name.trim(),
          phone: phone.trim() || undefined,
          date_of_birth: date_of_birth || undefined,
          notes: notes.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.errors) {
          setFieldErrors(data.errors)
        } else {
          setError(data.error ?? "Failed to update profile. Please try again.")
        }
        return
      }

      setSuccess(true)
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading your profile...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your profile information
          </p>
        </div>
        <Link
          href="/patient/appointments"
          className="text-sm font-medium text-primary hover:underline"
        >
          My Appointments
        </Link>
      </div>

      <div className="rounded-lg border p-6 shadow-sm">
        {success && (
          <div className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-2">
            <label htmlFor="full_name" className="text-sm font-medium">
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              id="full_name"
              type="text"
              value={full_name}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              required
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {fieldErrors.full_name && (
              <p className="text-xs text-destructive">{fieldErrors.full_name}</p>
            )}
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email{" "}
              <span className="text-muted-foreground text-xs">(cannot be changed)</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              readOnly
              disabled
              className="w-full rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1-555-123-4567"
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {fieldErrors.phone && (
              <p className="text-xs text-destructive">{fieldErrors.phone}</p>
            )}
          </div>

          {/* Date of Birth */}
          <div className="space-y-2">
            <label htmlFor="date_of_birth" className="text-sm font-medium">
              Date of Birth{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <input
              id="date_of_birth"
              type="date"
              value={date_of_birth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {fieldErrors.date_of_birth && (
              <p className="text-xs text-destructive">{fieldErrors.date_of_birth}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label htmlFor="notes" className="text-sm font-medium">
              Notes{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Allergies, medical conditions, etc."
              rows={3}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {fieldErrors.notes && (
              <p className="text-xs text-destructive">{fieldErrors.notes}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>

      <DeleteAccountSection />
    </div>
  )
}
