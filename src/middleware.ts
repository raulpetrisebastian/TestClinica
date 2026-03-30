import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

/**
 * Route prefix → required role mapping.
 * Duplicated from lib/rbac to avoid importing non-edge-compatible code.
 */
const ROUTE_ROLES: Record<string, string> = {
  "/patient": "PATIENT",
  "/doctor": "DOCTOR",
  "/admin": "ADMIN",
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Determine the required role for this route
  const requiredRole = Object.entries(ROUTE_ROLES).find(([prefix]) =>
    pathname.startsWith(prefix)
  )?.[1]

  // If no role required, allow through (public route)
  if (!requiredRole) {
    return NextResponse.next()
  }

  // Check for authentication token
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  // Unauthenticated → redirect to /login
  if (!token) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Unauthorized (wrong role) → redirect to /
  if (token.role !== requiredRole) {
    const homeUrl = new URL("/", request.url)
    homeUrl.searchParams.set("error", "unauthorized")
    return NextResponse.redirect(homeUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/admin/:path*"],
}
