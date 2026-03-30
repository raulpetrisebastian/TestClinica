import Link from "next/link"
import { prisma } from "@/lib/db"

export const metadata = {
  title: "Our Services | Medical Clinic",
  description:
    "Explore our comprehensive range of medical specializations and book an appointment today.",
}

export default async function ServicesPage() {
  const specializations = await prisma.specialization.findMany({
    orderBy: { name: "asc" },
    include: {
      doctors: {
        where: { is_active: true },
        select: { consultation_price: true },
      },
    },
  })

  return (
    <main>
      {/* Page Header */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium text-primary-foreground mb-4">
              Our Services
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Comprehensive Medical Specializations
            </h1>
            <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg leading-relaxed">
              Our team of board-certified specialists provides expert care across a wide range of
              medical disciplines — all under one roof.
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          {specializations.length === 0 ? (
            <div className="mx-auto max-w-md text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
                <svg
                  className="h-8 w-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No Services Available
              </h2>
              <p className="text-muted-foreground mb-6">
                We are currently updating our list of services. Please check back soon or contact
                us directly for more information.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {specializations.map((spec) => {
                const prices = spec.doctors
                  .map((d) => Number(d.consultation_price))
                  .filter((p) => p > 0)

                const minPrice = prices.length > 0 ? Math.min(...prices) : null
                const maxPrice = prices.length > 0 ? Math.max(...prices) : null

                const priceRange =
                  minPrice !== null && maxPrice !== null
                    ? minPrice === maxPrice
                      ? `$${minPrice.toFixed(0)}`
                      : `$${minPrice.toFixed(0)} – $${maxPrice.toFixed(0)}`
                    : "Contact for pricing"

                return (
                  <article
                    key={spec.id}
                    className="flex flex-col rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow p-6"
                  >
                    <div className="flex-1">
                      <h2 className="text-lg font-semibold text-foreground mb-2">{spec.name}</h2>
                      {spec.description ? (
                        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                          {spec.description}
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                          Expert care delivered by our certified medical team.
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                          Consultation Price
                        </p>
                        <p className="text-sm font-semibold text-primary">{priceRange}</p>
                      </div>
                      <Link
                        href="/booking"
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        Book Now
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 md:py-16 bg-muted/30 border-t border-border">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Not Sure Which Service You Need?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Our team is happy to guide you to the right specialist. Contact us and we will help
              you find the best care for your needs.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Book Appointment
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
