import Link from "next/link"
import Image from "next/image"
import { prisma } from "@/lib/db"

export const metadata = {
  title: "Our Doctors | Medical Clinic",
  description:
    "Meet our team of board-certified doctors and specialists. Book an appointment with the right doctor for your needs.",
}

interface DoctorsPageProps {
  searchParams?: { specialization_id?: string }
}

export default async function DoctorsPage({ searchParams }: DoctorsPageProps) {
  const specializationFilter = searchParams?.specialization_id

  const doctors = await prisma.doctor.findMany({
    where: {
      is_active: true,
      ...(specializationFilter ? { specialization_id: specializationFilter } : {}),
    },
    orderBy: { full_name: "asc" },
    include: {
      specialization: {
        select: { id: true, name: true },
      },
    },
  })

  // Fetch all specializations for the filter bar
  const specializations = await prisma.specialization.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  })

  return (
    <main>
      {/* Page Header */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium text-primary-foreground mb-4">
              Our Team
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Meet Our Doctors
            </h1>
            <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg leading-relaxed">
              Our team of experienced, board-certified specialists is dedicated to providing
              compassionate, expert care tailored to your health needs.
            </p>
          </div>
        </div>
      </section>

      {/* Specialization Filter */}
      {specializations.length > 0 && (
        <section className="py-6 border-b border-border bg-background">
          <div className="container">
            <div className="flex flex-wrap gap-2 justify-center">
              <Link
                href="/doctors"
                className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  !specializationFilter
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                All Specializations
              </Link>
              {specializations.map((spec) => (
                <Link
                  key={spec.id}
                  href={`/doctors?specialization_id=${spec.id}`}
                  className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    specializationFilter === spec.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {spec.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Doctors Grid */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          {doctors.length === 0 ? (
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No Doctors Available
              </h2>
              <p className="text-muted-foreground mb-6">
                {specializationFilter
                  ? "No doctors are currently available for this specialization. Please check another specialization or contact us."
                  : "We are currently updating our team directory. Please check back soon or contact us directly."}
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
              {doctors.map((doctor) => (
                <article
                  key={doctor.id}
                  className="flex flex-col rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Doctor Photo */}
                  <div className="relative h-56 w-full bg-muted">
                    {doctor.photo_url ? (
                      <Image
                        src={doctor.photo_url}
                        alt={`Photo of ${doctor.full_name}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-muted">
                        <svg
                          className="h-20 w-20 text-muted-foreground/40"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Doctor Info */}
                  <div className="flex flex-col flex-1 p-6">
                    <div className="flex-1">
                      <p className="text-xs font-medium text-primary uppercase tracking-wide mb-1">
                        {doctor.specialization.name}
                      </p>
                      <h2 className="text-lg font-semibold text-foreground mb-2">
                        {doctor.full_name}
                      </h2>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {doctor.bio}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                          Consultation
                        </p>
                        <p className="text-sm font-semibold text-primary">
                          ${Number(doctor.consultation_price).toFixed(0)}
                        </p>
                      </div>
                      <Link
                        href={`/booking?doctor_id=${doctor.id}`}
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        Book Appointment
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 md:py-16 bg-muted/30 border-t border-border">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Ready to Book Your Appointment?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Choose your preferred doctor and schedule a consultation at a time that works for
              you. Our booking process is quick and simple.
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
