import Link from "next/link"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  return (
    <section className="relative bg-primary text-primary-foreground">
      <div className="container py-20 md:py-32 lg:py-40">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Your Health, Our Priority
          </h1>
          <p className="mt-6 text-lg text-primary-foreground/80 sm:text-xl md:text-2xl">
            Compassionate, professional medical care for you and your family.
            Book an appointment with our specialist doctors today.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="text-base font-semibold"
            >
              <Link href="/booking">Book Appointment</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-base font-semibold border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10"
            >
              <Link href="/services">Our Services</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
