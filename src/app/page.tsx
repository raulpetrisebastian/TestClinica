import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold text-primary mb-4">
        Medical Clinic
      </h1>
      <p className="text-muted-foreground mb-8">
        Your health, our priority.
      </p>
      <Button size="lg">Book Appointment</Button>
    </main>
  )
}
