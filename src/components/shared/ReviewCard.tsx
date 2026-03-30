interface ReviewCardProps {
  name: string
  review: string
  rating: number
  role?: string
}

export function ReviewCard({ name, review, rating, role }: ReviewCardProps) {
  return (
    <div className="flex flex-col rounded-xl border bg-card p-6 shadow-sm">
      {/* Star rating */}
      <div className="mb-4 flex gap-1" aria-label={`${rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <svg
            key={i}
            className={`h-5 w-5 ${i < rating ? "text-yellow-400" : "text-muted-foreground/30"}`}
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>

      {/* Review quote */}
      <blockquote className="flex-1 text-sm text-muted-foreground leading-relaxed">
        &ldquo;{review}&rdquo;
      </blockquote>

      {/* Reviewer name */}
      <div className="mt-4 border-t pt-4">
        <p className="font-semibold text-foreground">{name}</p>
        {role && <p className="text-xs text-muted-foreground">{role}</p>}
      </div>
    </div>
  )
}
