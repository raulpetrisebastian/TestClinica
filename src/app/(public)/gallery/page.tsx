import Image from "next/image"
import { prisma } from "@/lib/db"

export const metadata = {
  title: "Gallery | Medical Clinic",
  description:
    "Take a look inside our modern, well-equipped medical facility designed with your comfort in mind.",
}

export default async function GalleryPage() {
  const galleryItems = await prisma.galleryItem.findMany({
    where: { is_visible: true },
    orderBy: { sort_order: "asc" },
  })

  return (
    <main>
      {/* Page Header */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium text-primary-foreground mb-4">
              Gallery
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Our Facilities
            </h1>
            <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg leading-relaxed">
              A look inside our modern, well-equipped medical facility designed with your comfort
              and wellbeing in mind.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          {galleryItems.length === 0 ? (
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
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">No Photos Available</h2>
              <p className="text-muted-foreground">
                We are currently updating our gallery. Please check back soon to see photos of our
                facility.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
              {galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-video overflow-hidden rounded-xl bg-muted"
                >
                  <Image
                    src={item.image_url}
                    alt={item.alt_text}
                    fill
                    className="object-cover transition-transform hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
