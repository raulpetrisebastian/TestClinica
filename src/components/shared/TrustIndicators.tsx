const indicators = [
  { value: "15+", label: "Years of Experience" },
  { value: "10,000+", label: "Patients Served" },
  { value: "25+", label: "Expert Doctors" },
]

export function TrustIndicators() {
  return (
    <section className="bg-primary/5 py-12 md:py-16">
      <div className="container">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {indicators.map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-4xl font-bold text-primary md:text-5xl">{value}</p>
              <p className="mt-2 text-sm font-medium text-muted-foreground md:text-base">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
