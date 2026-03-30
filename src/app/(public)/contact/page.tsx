import { prisma } from "@/lib/db"
import ContactForm from "@/components/contact/ContactForm"

export const metadata = {
  title: "Contact Us | Medical Clinic",
  description:
    "Get in touch with our clinic. Find our address, phone number, email, and opening hours, or send us a message.",
}

export default async function ContactPage() {
  // ClinicSettings is a singleton record (id = "singleton")
  const clinicSettings = await prisma.clinicSettings.findUnique({
    where: { id: "singleton" },
  })

  const phone = clinicSettings?.phone ?? "+1 (555) 000-0000"
  const email = clinicSettings?.email ?? "info@medicalclinic.com"
  const address = clinicSettings?.address ?? "123 Main Street, City, State 00000"
  const mapEmbedUrl = clinicSettings?.map_embed_url ?? ""
  const openingHours = clinicSettings?.opening_hours ?? "Mon–Fri: 8:00 AM – 6:00 PM\nSat: 9:00 AM – 1:00 PM\nSun: Closed"

  return (
    <main>
      {/* Page Header */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium text-primary-foreground mb-4">
              Contact Us
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Get in Touch
            </h1>
            <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg leading-relaxed">
              We are here to help. Reach out to us by phone, email, or fill in the form below
              and we will respond as soon as possible.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* Left column: contact info + hours + map */}
            <div className="space-y-10">
              {/* Contact Information */}
              <div>
                <h2 className="text-xl font-bold text-foreground mb-6">Contact Information</h2>
                <ul className="space-y-5">
                  {/* Phone */}
                  <li className="flex items-start gap-4">
                    <div className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-0.5">
                        Phone
                      </p>
                      <a
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {phone}
                      </a>
                    </div>
                  </li>

                  {/* Email */}
                  <li className="flex items-start gap-4">
                    <div className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-0.5">
                        Email
                      </p>
                      <a
                        href={`mailto:${email}`}
                        className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                      >
                        {email}
                      </a>
                    </div>
                  </li>

                  {/* Address */}
                  <li className="flex items-start gap-4">
                    <div className="flex-shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-0.5">
                        Address
                      </p>
                      <p className="text-sm font-medium text-foreground whitespace-pre-line">
                        {address}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Opening Hours */}
              <div>
                <h2 className="text-xl font-bold text-foreground mb-4">Opening Hours</h2>
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                  <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">
                    {openingHours}
                  </p>
                </div>
              </div>

              {/* Map */}
              <div>
                <h2 className="text-xl font-bold text-foreground mb-4">Find Us</h2>
                <div className="rounded-xl overflow-hidden border border-border shadow-sm aspect-video bg-muted">
                  {mapEmbedUrl ? (
                    <iframe
                      src={mapEmbedUrl}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Clinic location map"
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full text-muted-foreground gap-2 p-6">
                      <svg
                        className="h-10 w-10 opacity-40"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
                        />
                      </svg>
                      <p className="text-sm text-center">Map location not configured yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right column: contact form */}
            <div>
              <h2 className="text-xl font-bold text-foreground mb-6">Send Us a Message</h2>
              <div className="rounded-xl border border-border bg-card shadow-sm p-6 md:p-8">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
