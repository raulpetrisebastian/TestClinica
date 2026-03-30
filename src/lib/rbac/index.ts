import { Role } from "@prisma/client"
import { getServerAuthSession } from "@/lib/auth/helpers"
import { NextResponse } from "next/server"

/**
 * Maps route prefixes to the required role.
 */
export const PROTECTED_ROUTES: Record<string, Role> = {
  "/patient": "PATIENT",
  "/doctor": "DOCTOR",
  "/admin": "ADMIN",
}

/**
 * Get the required role for a given pathname.
 * Returns null if the route is public.
 */
export function getRequiredRole(pathname: string): Role | null {
  for (const [prefix, role] of Object.entries(PROTECTED_ROUTES)) {
    if (pathname.startsWith(prefix)) {
      return role
    }
  }
  return null
}

/**
 * Server-side role check for API route handlers.
 * Returns the session if authorized, or a NextResponse error.
 *
 * Usage in route handlers:
 * ```
 * const result = await requireRole("ADMIN")
 * if (result instanceof NextResponse) return result
 * const session = result
 * ```
 */
export async function requireRole(
  ...allowedRoles: Role[]
): Promise<Awaited<ReturnType<typeof getServerAuthSession>> | NextResponse> {
  const session = await getServerAuthSession()

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  if (!allowedRoles.includes(session.user.role)) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    )
  }

  return session
}
