import Link from "next/link"
import { getServerAuthSession } from "@/lib/auth/helpers"
import { NavbarClient } from "./NavbarClient"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Doctors", href: "/doctors" },
  { label: "Contact", href: "/contact" },
]

export async function Navbar() {
  const session = await getServerAuthSession()

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="container flex h-16 items-center justify-between relative">
        {/* Logo / clinic name */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-primary"
        >
          Medical Clinic
        </Link>

        {/* Desktop nav links (server-rendered, no JS needed) */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Auth-state aware section + mobile menu (client component) */}
        <NavbarClient session={session} navLinks={NAV_LINKS} />
      </div>
    </header>
  )
}
