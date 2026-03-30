import { prisma } from "@/lib/db"

export const metadata = {
  title: "Patient Reviews | Medical Clinic",
  description:
    "Read what our patients say about their experience at Medical Clinic.",
}

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    where: { is_published: true },
    orderBy: { created_at: "desc" },
  })

  return (
    <main>
      {/* Page Header */}
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium text-primary-foreground mb-4">
              Testimonials
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              What Our Patients Say
            </h1>
            <p className="mt-6 text-base text-primary-foreground/80 sm:text-lg leading-relaxed">
              Thousands of patients trust us with their health. Here is what some of them have to
              say about their experience at our clinic.
            </p>
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container">
          {reviews.length === 0 ? (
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
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                No Reviews Yet
              </h2>
              <p className="text-muted-foreground">
                Be the first to share your experience with us.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => {
                const formattedDate = new Date(review.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })

                return (
                  <article
                    key={review.id}
                    className="flex flex-col rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow p-6"
                  >
                    {/* Star rating */}
                    <div
                      className="mb-4 flex gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i}
                          className={`h-5 w-5 ${i < review.rating ? "text-yellow-400" : "text-muted-foreground/30"}`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          aria-hidden="true"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>

                    {/* Review text */}
                    <blockquote className="flex-1 text-sm text-muted-foreground leading-relaxed">
                      &ldquo;{review.text}&rdquo;
                    </blockquote>

                    {/* Reviewer name and date */}
                    <div className="mt-4 border-t border-border pt-4">
                      <p className="font-semibold text-foreground">{review.patient_name}</p>
                      <p className="text-xs text-muted-foreground">{formattedDate}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
