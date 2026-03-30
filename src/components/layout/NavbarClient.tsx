"use client"

import { useState } from "react"
import Link from "next/link"
import { signOut } from "next-auth/react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Session } from "next-auth"
import type { Role } from "@prisma/client"

const DASHBOARD_LINKS: Record<Role, string> = {
  PATIENT: "/patient/dashboard",
  DOCTOR: "/doctor/dashboard",
  ADMIN: "/admin/dashboard",
}

interface NavLink {
  label: string
  href: string
}

interface NavbarClientProps {
  session: Session | null
  navLinks: NavLink[]
}

export function NavbarClient({ session, navLinks }: NavbarClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const dashboardHref =
    session?.user.role ? DASHBOARD_LINKS[session.user.role] : "/"

  return (
    <>
      {/* Desktop auth buttons */}
      <div className="hidden md:flex items-center gap-2">
        {session ? (
          <>
            <Link
              href={dashboardHref}
              className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
            >
              {session.user.name ?? session.user.email}
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Register</Link>
            </Button>
          </>
        )}
      </div>

      {/* Mobile hamburger button */}
      <button
        className="md:hidden p-2 rounded-md hover:bg-accent"
        aria-label="Toggle mobile menu"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 bg-background border-b shadow-md md:hidden z-50">
          <div className="container py-4 flex flex-col gap-4">
            {navLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </Link>
            ))}

            <div className="flex flex-col gap-2 pt-2 border-t">
              {session ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {session.user.name ?? session.user.email}
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      signOut({ callbackUrl: "/" })
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
