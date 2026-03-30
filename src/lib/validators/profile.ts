export interface ProfileInput {
  full_name: string
  phone?: string
  date_of_birth?: string
  notes?: string
}

export interface ValidationResult {
  success: boolean
  errors?: Record<string, string>
}

/**
 * Validates profile update input server-side.
 * Returns { success: true } on valid data, or { success: false, errors } on invalid.
 */
export function validateProfile(data: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {}

  // full_name: required, non-empty string
  const full_name = typeof data.full_name === "string" ? data.full_name.trim() : ""
  if (!full_name) {
    errors.full_name = "Full name is required"
  }

  // phone: optional — no format enforced at validation layer
  // date_of_birth: optional — accepted as ISO date string
  // notes: optional — free text

  if (Object.keys(errors).length > 0) {
    return { success: false, errors }
  }

  return { success: true }
}
