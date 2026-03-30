export interface RegisterInput {
  full_name: string
  email: string
  password: string
  confirm_password: string
  phone?: string
  date_of_birth?: string
}

export interface ValidationResult {
  success: boolean
  errors?: Record<string, string>
}

/**
 * Validates registration form input server-side.
 * Returns { success: true } on valid data, or { success: false, errors } on invalid.
 */
export function validateRegister(data: Record<string, unknown>): ValidationResult {
  const errors: Record<string, string> = {}

  // full_name: required, non-empty string
  const full_name = typeof data.full_name === "string" ? data.full_name.trim() : ""
  if (!full_name) {
    errors.full_name = "Full name is required"
  }

  // email: required, valid format
  const email = typeof data.email === "string" ? data.email.trim() : ""
  if (!email) {
    errors.email = "Email is required"
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Invalid email format"
  }

  // password: required, minimum 8 characters
  const password = typeof data.password === "string" ? data.password : ""
  if (!password) {
    errors.password = "Password is required"
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters"
  }

  // confirm_password: must match password
  const confirm_password =
    typeof data.confirm_password === "string" ? data.confirm_password : ""
  if (password && confirm_password !== password) {
    errors.confirm_password = "Passwords do not match"
  }

  // phone: optional, no specific format enforced at validation layer
  // date_of_birth: optional, accepted as string (ISO date)

  if (Object.keys(errors).length > 0) {
    return { success: false, errors }
  }

  return { success: true }
}

export const registerSchema = {
  safeParse: (data: unknown) => {
    const result = validateRegister(data as Record<string, unknown>)
    if (result.success) {
      return { success: true as const }
    }
    return {
      success: false as const,
      error: {
        flatten: () => ({
          fieldErrors: Object.fromEntries(
            Object.entries(result.errors ?? {}).map(([k, v]) => [k, [v]])
          ),
        }),
      },
    }
  },
}
