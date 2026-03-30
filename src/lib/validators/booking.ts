/**
 * Validator for booking form payloads.
 * Mirrors the pattern from src/lib/validators/register.ts (DECISION-20).
 */

export interface BookingInput {
  doctorId: string
  date: string
  startTime: string
  specialization_id: string
}

export interface ValidationResult {
  success: boolean
  errors?: Record<string, string>
}

/** Validates YYYY-MM-DD date string. */
function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(value)
  return !isNaN(d.getTime())
}

/** Validates HH:MM time string (24-hour). */
function isValidTime(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false
  const [h, m] = value.split(":").map(Number)
  return h >= 0 && h <= 23 && m >= 0 && m <= 59
}

/**
 * Validates booking form input.
 * Returns { success: true } on valid data, or { success: false, errors } on invalid.
 */
export function validateBooking(
  data: Record<string, unknown>
): ValidationResult {
  const errors: Record<string, string> = {}

  // doctorId — required
  const doctorId =
    typeof data.doctorId === "string" ? data.doctorId.trim() : ""
  if (!doctorId) {
    errors.doctorId = "Please select a doctor"
  }

  // date — required, valid YYYY-MM-DD format
  const date = typeof data.date === "string" ? data.date.trim() : ""
  if (!date) {
    errors.date = "Please select an appointment date"
  } else if (!isValidDate(date)) {
    errors.date = "Please enter a valid date (YYYY-MM-DD)"
  }

  // startTime — required, valid HH:MM format
  const startTime =
    typeof data.startTime === "string" ? data.startTime.trim() : ""
  if (!startTime) {
    errors.startTime = "Please select an appointment time"
  } else if (!isValidTime(startTime)) {
    errors.startTime = "Please select a valid time slot"
  }

  // specialization_id — required
  const specialization_id =
    typeof data.specialization_id === "string"
      ? data.specialization_id.trim()
      : ""
  if (!specialization_id) {
    errors.specialization_id = "Specialization information is missing"
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors }
  }

  return { success: true }
}
