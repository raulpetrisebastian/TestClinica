import Image from "next/image"
import Link from "next/link"
import { HeroSection } from "@/components/shared/HeroSection"
import { ServiceCard } from "@/components/shared/ServiceCard"
import { TrustIndicators } from "@/components/shared/TrustIndicators"
import { ReviewCard } from "@/components/shared/ReviewCard"

const services = [
  {
    title: "General Medicine",
    description:
      "Comprehensive primary care for all ages, including preventive check-ups, chronic disease management, and acute illness treatment.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    title: "Cardiology",
    description:
      "Advanced cardiac diagnostics and treatment. Our board-certified cardiologists provide comprehensive heart health services.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    title: "Dermatology",
    description:
      "Expert skin care for medical and cosmetic concerns. Diagnosis and treatment of skin, hair, and nail conditions.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
  {
    title: "Pediatrics",
    description:
      "Dedicated medical care for infants, children, and adolescents. Wellness visits, vaccinations, and developmental screenings.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const reviews = [
  {
    name: "Sarah Johnson",
    review:
      "The care I received at Medical Clinic was outstanding. The doctors are professional, attentive, and truly listen to your concerns. I highly recommend this clinic to anyone looking for quality healthcare.",
    rating: 5,
    role: "Patient since 2021",
  },
  {
    name: "Michael Torres",
    review:
      "Booking an appointment was simple and the waiting time was minimal. The staff is friendly and the facility is spotless. My cardiologist provided a thorough explanation of my diagnosis.",
    rating: 5,
    role: "Patient since 2022",
  },
  {
    name: "Linda Chen",
    review:
      "I brought my children here for their annual check-ups. The pediatrician was fantastic with kids — patient, gentle, and knowledgeable. We will definitely be back.",
    rating: 4,
    role: "Parent & Patient since 2020",
  },
]

const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=80",
    alt: "Modern clinic reception area",
  },
  {
    src: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?w=600&q=80",
    alt: "Doctor consultation room",
  },
  {
    src: "https://images.unsplash.com/photo-1504813184591-01572f98c85f?w=600&q=80",
    alt: "Medical examination equipment",
  },
  {
    src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&q=80",
    alt: "Specialist doctor with patient",
  },
  {
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=80",
    alt: "Clinic waiting area",
  },
  {
    src: "https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?w=600&q=80",
    alt: "Laboratory diagnostics",
  },
]

export default function HomePage() {
  return (
    <main>
      {/* Hero Section */}
      <HeroSection />

      {/* Clinic Presentation / About */}
      <section className="py-16 md:py-24 lg:py-32 bg-background">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary mb-4">
              About Our Clinic
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              Compassionate Care, Exceptional Medicine
            </h2>
            <p className="mt-6 text-base text-muted-foreground sm:text-lg leading-relaxed">
              Founded over 15 years ago, Medical Clinic has been a trusted name in comprehensive
              healthcare. Our team of board-certified specialists and primary care physicians is
              committed to providing evidence-based, patient-centered care in a warm and welcoming
              environment.
            </p>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg leading-relaxed">
              We believe that great health begins with a great doctor-patient relationship. Every
              visit starts with attentive listening and ends with a clear, personalised plan for
              your wellbeing.
            </p>
            <div className="mt-8">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
              >
                Meet our medical team
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <TrustIndicators />

      {/* Featured Services */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <div className="mb-12 text-center">
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary mb-4">
              Our Services
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Comprehensive Medical Services
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              We offer a wide range of specialised medical services to meet all your healthcare needs
              under one roof.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard
                key={service.title}
                title={service.title}
                description={service.description}
                icon={service.icon}
              />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg border border-primary px-6 py-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
            >
              View all services
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews / Testimonials */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          <div className="mb-12 text-center">
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary mb-4">
              Testimonials
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              What Our Patients Say
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              Thousands of patients trust us with their health. Here is what some of them have to say
              about their experience.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.name}
                name={review.name}
                review={review.review}
                rating={review.rating}
                role={review.role}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <div className="mb-12 text-center">
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary mb-4">
              Gallery
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Our Facilities
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              A look inside our modern, well-equipped medical facility designed with your comfort
              in mind.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3">
            {galleryImages.map((image) => (
              <div
                key={image.alt}
                className="relative aspect-video overflow-hidden rounded-xl bg-muted"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform hover:scale-105"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 33vw"
                  placeholder="blur"
                  blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Take Charge of Your Health?
            </h2>
            <p className="mt-4 text-lg text-primary-foreground/80">
              Schedule an appointment with one of our specialist doctors today. Same-day
              appointments available for urgent medical needs.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-3 text-base font-semibold text-primary hover:bg-white/90 transition-colors"
              >
                Book Appointment
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg border border-primary-foreground/50 px-8 py-3 text-base font-semibold text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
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
