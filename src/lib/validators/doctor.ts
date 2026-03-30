/**
 * Validator for doctor create/update payloads.
 * Mirrors the pattern from src/lib/validators/profile.ts (DECISION-20).
 */

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function validateDoctor(
  data: Record<string, unknown>,
  partial = false
): { success: boolean; errors?: Record<string, string> } {
  const errors: Record<string, string> = {}

  // full_name — required unless partial mode
  if (!partial || data.full_name !== undefined) {
    const full_name =
      typeof data.full_name === "string" ? data.full_name.trim() : ""
    if (!full_name) {
      errors.full_name = "Full name is required"
    }
  }

  // email — required unless partial mode; always validated when present
  if (!partial || data.email !== undefined) {
    const email =
      typeof data.email === "string" ? data.email.trim() : ""
    if (!email) {
      errors.email = "Email is required"
    } else if (!isValidEmail(email)) {
      errors.email = "Invalid email address"
    }
  }

  // specialization_id — required unless partial mode
  if (!partial || data.specialization_id !== undefined) {
    const specialization_id =
      typeof data.specialization_id === "string"
        ? data.specialization_id.trim()
        : ""
    if (!specialization_id) {
      errors.specialization_id = "Specialization is required"
    }
  }

  // bio — required unless partial mode
  if (!partial || data.bio !== undefined) {
    const bio = typeof data.bio === "string" ? data.bio.trim() : ""
    if (!bio) {
      errors.bio = "Bio is required"
    }
  }

  // photo_url — required unless partial mode
  if (!partial || data.photo_url !== undefined) {
    const photo_url =
      typeof data.photo_url === "string" ? data.photo_url.trim() : ""
    if (!photo_url) {
      errors.photo_url = "Photo URL is required"
    }
  }

  // consultation_price — required unless partial mode; must be positive
  if (!partial || data.consultation_price !== undefined) {
    const price = Number(data.consultation_price)
    if (
      data.consultation_price === undefined ||
      data.consultation_price === null ||
      data.consultation_price === ""
    ) {
      errors.consultation_price = "Consultation price is required"
    } else if (isNaN(price) || price <= 0) {
      errors.consultation_price =
        "Consultation price must be a positive number"
    }
  }

  // is_active — optional boolean, validated only when present
  if (data.is_active !== undefined) {
    if (typeof data.is_active !== "boolean") {
      errors.is_active = "is_active must be a boolean"
    }
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors }
  }
  return { success: true }
}
