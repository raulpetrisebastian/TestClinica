"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

// ─── Types ────────────────────────────────────────────────────────────────────

interface Specialization {
  id: string
  name: string
}

interface Doctor {
  id: string
  full_name: string
  specialization_id: string
  specialization: Specialization
  consultation_price: number | string
  photo_url: string | null
  bio: string | null
}

// ─── Step constants ───────────────────────────────────────────────────────────

const STEP_DOCTOR = 1
const STEP_DATE = 2
const STEP_SLOT = 3
const STEP_CONFIRM = 4
const STEP_SUCCESS = 5

const STEP_LABELS = [
  "Select Doctor",
  "Select Date",
  "Select Time",
  "Confirm",
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns today's date in YYYY-MM-DD (UTC) — used as min for date input. */
function todayString(): string {
  const now = new Date()
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, "0")
  const d = String(now.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

// ─── Booking Page ─────────────────────────────────────────────────────────────

export default function BookingPage() {
  const { status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  // Multi-step state
  const [step, setStep] = useState<number>(STEP_DOCTOR)

  // Doctor selection
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [doctorsLoading, setDoctorsLoading] = useState(true)
  const [doctorsError, setDoctorsError] = useState<string | null>(null)
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("")
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)

  // Date selection
  const [selectedDate, setSelectedDate] = useState<string>("")

  // Time slot selection
  const [slots, setSlots] = useState<string[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string>("")

  // Submission
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [, setBookedAppointmentId] = useState<string | null>(null)

  // ── Auth guard ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/booking")
    }
  }, [status, router])

  // ── Pre-select doctor from ?doctor_id= query param ──────────────────────────

  useEffect(() => {
    const preselectedId = searchParams.get("doctor_id")
    if (preselectedId) {
      setSelectedDoctorId(preselectedId)
    }
  }, [searchParams])

  // ── Fetch doctors on mount ──────────────────────────────────────────────────

  useEffect(() => {
    async function fetchDoctors() {
      try {
        const res = await fetch("/api/doctors")
        if (!res.ok) {
          setDoctorsError("Failed to load doctors. Please try again.")
          return
        }
        const data = await res.json()
        const activeDoctors: Doctor[] = (data.doctors ?? []).filter(
          (d: Doctor & { is_active?: boolean }) => d.is_active !== false
        )
        setDoctors(activeDoctors)

        // If a doctor was pre-selected via query param, advance to step 2
        const preselectedId = searchParams.get("doctor_id")
        if (preselectedId) {
          const found = activeDoctors.find((d) => d.id === preselectedId)
          if (found) {
            setSelectedDoctor(found)
            setStep(STEP_DATE)
          }
        }
      } catch {
        setDoctorsError("An unexpected error occurred. Please try again.")
      } finally {
        setDoctorsLoading(false)
      }
    }

    fetchDoctors()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Fetch slots when step 3 is reached ─────────────────────────────────────

  useEffect(() => {
    if (step !== STEP_SLOT || !selectedDoctorId || !selectedDate) return

    async function fetchSlots() {
      setSlotsLoading(true)
      setSlotsError(null)
      setSlots([])
      setSelectedSlot("")
      try {
        const url = `/api/availability?doctorId=${encodeURIComponent(selectedDoctorId)}&date=${encodeURIComponent(selectedDate)}`
        const res = await fetch(url)
        if (!res.ok) {
          const data = await res.json()
          setSlotsError(data.error ?? "Failed to load available slots.")
          return
        }
        const data = await res.json()
        setSlots(data.slots ?? [])
      } catch {
        setSlotsError("Failed to load available slots. Please try again.")
      } finally {
        setSlotsLoading(false)
      }
    }

    fetchSlots()
  }, [step, selectedDoctorId, selectedDate])

  // ── Step navigation ─────────────────────────────────────────────────────────

  function handleSelectDoctor(doctor: Doctor) {
    setSelectedDoctorId(doctor.id)
    setSelectedDoctor(doctor)
    setStep(STEP_DATE)
  }

  function handleDateNext() {
    if (!selectedDate) return
    setStep(STEP_SLOT)
  }

  function handleSlotNext() {
    if (!selectedSlot) return
    setStep(STEP_CONFIRM)
  }

  function handleBack() {
    if (step === STEP_DATE) {
      setStep(STEP_DOCTOR)
    } else if (step === STEP_SLOT) {
      setStep(STEP_DATE)
    } else if (step === STEP_CONFIRM) {
      setStep(STEP_SLOT)
    }
  }

  // ── Submit booking ──────────────────────────────────────────────────────────

  async function handleConfirmBooking() {
    if (!selectedDoctor || !selectedDate || !selectedSlot) return

    setIsSubmitting(true)
    setBookingError(null)

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
          specialization_id: selectedDoctor.specialization_id,
          date: selectedDate,
          startTime: selectedSlot,
        }),
      })

      const data = await res.json()

      if (res.status === 409) {
        setBookingError(
          "This slot is already booked by another patient. Please select a different time."
        )
        setStep(STEP_SLOT)
        return
      }

      if (!res.ok) {
        setBookingError(data.error ?? "Failed to book appointment. Please try again.")
        return
      }

      setBookedAppointmentId(data.appointment?.id ?? null)
      setStep(STEP_SUCCESS)
    } catch {
      setBookingError("An unexpected error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Loading states ──────────────────────────────────────────────────────────

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Redirecting to login...</p>
      </div>
    )
  }

  // ── Success state ───────────────────────────────────────────────────────────

  if (step === STEP_SUCCESS) {
    return (
      <main className="min-h-screen bg-background">
        <div className="container mx-auto max-w-2xl px-4 py-16">
          <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-6">
              <svg
                className="h-8 w-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Booking Confirmed!
            </h1>
            <p className="text-muted-foreground mb-2">
              Your appointment has been successfully booked.
            </p>
            {selectedDoctor && (
              <p className="text-sm text-muted-foreground mb-1">
                <span className="font-medium">Doctor:</span> {selectedDoctor.full_name}
              </p>
            )}
            {selectedDate && (
              <p className="text-sm text-muted-foreground mb-1">
                <span className="font-medium">Date:</span> {selectedDate}
              </p>
            )}
            {selectedSlot && (
              <p className="text-sm text-muted-foreground mb-6">
                <span className="font-medium">Time:</span> {selectedSlot}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/patient/appointments"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                View My Appointments
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  // ── Main wizard layout ──────────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-background">
      {/* Page Header */}
      <section className="py-10 md:py-14 bg-primary text-primary-foreground">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Book an Appointment
          </h1>
          <p className="mt-3 text-sm text-primary-foreground/80 sm:text-base">
            Follow the steps below to schedule your visit.
          </p>
        </div>
      </section>

      {/* Step progress indicator */}
      <div className="border-b border-border bg-background py-4">
        <div className="container mx-auto max-w-3xl px-4">
          <ol className="flex items-center justify-between gap-2">
            {STEP_LABELS.map((label, idx) => {
              const stepNum = idx + 1
              const isActive = step === stepNum
              const isCompleted = step > stepNum
              return (
                <li
                  key={stepNum}
                  className="flex flex-1 flex-col items-center gap-1"
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : isActive
                        ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? "✓" : stepNum}
                  </span>
                  <span
                    className={`hidden text-xs sm:block ${
                      isActive ? "font-semibold text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      {/* Wizard content */}
      <div className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
        {/* Global booking error */}
        {bookingError && (
          <div className="mb-6 rounded-md bg-destructive/10 p-4 text-sm text-destructive">
            {bookingError}
          </div>
        )}

        {/* ── Step 1: Select Doctor ──────────────────────────────────────── */}
        {step === STEP_DOCTOR && (
          <section aria-label="Step 1: Select Doctor">
            <h2 className="text-xl font-semibold mb-4">Select a Doctor</h2>

            {doctorsLoading && (
              <p className="text-muted-foreground">Loading doctors...</p>
            )}

            {doctorsError && (
              <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                {doctorsError}
              </div>
            )}

            {!doctorsLoading && !doctorsError && doctors.length === 0 && (
              <div className="rounded-md bg-muted p-6 text-center text-muted-foreground">
                <p>No doctors are currently available. Please try again later.</p>
              </div>
            )}

            {!doctorsLoading && doctors.length > 0 && (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {doctors.map((doctor) => (
                  <li key={doctor.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectDoctor(doctor)}
                      className={`w-full text-left rounded-xl border p-4 shadow-sm transition-colors hover:border-primary hover:shadow-md ${
                        selectedDoctorId === doctor.id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card"
                      }`}
                    >
                      <p className="text-xs font-medium text-primary uppercase tracking-wide mb-1">
                        {doctor.specialization.name}
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {doctor.full_name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        ${Number(doctor.consultation_price).toFixed(0)} / consultation
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* ── Step 2: Select Date ────────────────────────────────────────── */}
        {step === STEP_DATE && (
          <section aria-label="Step 2: Select Date">
            <h2 className="text-xl font-semibold mb-4">Select a Date</h2>
            {selectedDoctor && (
              <p className="mb-4 text-sm text-muted-foreground">
                Booking with{" "}
                <span className="font-medium text-foreground">
                  {selectedDoctor.full_name}
                </span>
              </p>
            )}

            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <label
                htmlFor="booking-date"
                className="block text-sm font-medium text-foreground mb-2"
              >
                Appointment Date
              </label>
              <input
                id="booking-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={todayString()}
                className="w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary md:max-w-xs"
              />
              {selectedDate && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Selected: {selectedDate}
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleDateNext}
                disabled={!selectedDate}
                className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Select Time
              </button>
            </div>
          </section>
        )}

        {/* ── Step 3: Select Time Slot ───────────────────────────────────── */}
        {step === STEP_SLOT && (
          <section aria-label="Step 3: Select Time Slot">
            <h2 className="text-xl font-semibold mb-4">Select a Time Slot</h2>
            {selectedDoctor && selectedDate && (
              <p className="mb-4 text-sm text-muted-foreground">
                Available slots for{" "}
                <span className="font-medium text-foreground">
                  {selectedDoctor.full_name}
                </span>{" "}
                on <span className="font-medium text-foreground">{selectedDate}</span>
              </p>
            )}

            {slotsLoading && (
              <p className="text-muted-foreground">Loading available slots...</p>
            )}

            {slotsError && (
              <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                {slotsError}
              </div>
            )}

            {!slotsLoading && !slotsError && slots.length === 0 && (
              <div className="rounded-md bg-muted p-6 text-center">
                <p className="text-muted-foreground">
                  No available slots for this date. Please select a different date.
                </p>
              </div>
            )}

            {!slotsLoading && slots.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      selectedSlot === slot
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary hover:bg-primary/5"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSlotNext}
                disabled={!selectedSlot}
                className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next: Confirm Booking
              </button>
            </div>
          </section>
        )}

        {/* ── Step 4: Confirm ────────────────────────────────────────────── */}
        {step === STEP_CONFIRM && (
          <section aria-label="Step 4: Confirm Booking">
            <h2 className="text-xl font-semibold mb-4">Confirm Your Booking</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Please review your appointment details before confirming.
            </p>

            {/* Summary card */}
            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-border bg-muted/30">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Appointment Summary
                </h3>
              </div>
              <dl className="divide-y divide-border">
                <div className="flex items-center justify-between px-6 py-4">
                  <dt className="text-sm text-muted-foreground">Doctor</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {selectedDoctor?.full_name ?? "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-6 py-4">
                  <dt className="text-sm text-muted-foreground">Specialization</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {selectedDoctor?.specialization.name ?? "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-6 py-4">
                  <dt className="text-sm text-muted-foreground">Date</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {selectedDate || "—"}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-6 py-4">
                  <dt className="text-sm text-muted-foreground">Time</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {selectedSlot || "—"}
                  </dd>
                </div>
                {selectedDoctor && (
                  <div className="flex items-center justify-between px-6 py-4">
                    <dt className="text-sm text-muted-foreground">Consultation Fee</dt>
                    <dd className="text-sm font-semibold text-primary">
                      ${Number(selectedDoctor.consultation_price).toFixed(0)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {bookingError && (
              <div className="mb-4 rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                {bookingError}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                disabled={isSubmitting}
                className="inline-flex items-center rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Booking..." : "Confirm Booking"}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
