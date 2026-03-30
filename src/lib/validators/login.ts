/**
 * Validator for login form input.
 * Mirrors the pattern from src/lib/validators/register.ts (DECISION-20).
 */

export interface LoginInput {
  email: string
  password: string
}

export interface ValidationResult {
  success: boolean
  errors?: Record<string, string>
}

/**
 * Validates login form input.
 * Returns { success: true } on valid data, or { success: false, errors } on invalid.
 */
export function validateLogin(data: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {}

  // email: required, valid format
  const email = typeof data.email === "string" ? data.email.trim() : ""
  if (!email) {
    errors.email = "Email is required"
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address"
  }

  // password: required, non-empty
  const password = typeof data.password === "string" ? data.password : ""
  if (!password) {
    errors.password = "Password is required"
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors }
  }

  return { success: true }
}
