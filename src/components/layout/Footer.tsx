const currentYear = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {/* Clinic name & tagline */}
          <div>
            <p className="font-bold text-primary text-lg">Medical Clinic</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Your health, our priority.
            </p>
          </div>

          {/* Contact info */}
          <div>
            <p className="font-semibold text-foreground">Contact</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>
                <a
                  href="mailto:info@medicalclinic.com"
                  className="hover:text-primary transition-colors"
                >
                  info@medicalclinic.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+15550001234"
                  className="hover:text-primary transition-colors"
                >
                  +1 (555) 000-1234
                </a>
              </li>
              <li>123 Health Street, Wellness City, WC 00000</li>
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <p className="font-semibold text-foreground">Quick Links</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>
                <a href="/services" className="hover:text-primary transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="/doctors" className="hover:text-primary transition-colors">
                  Doctors
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-primary transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>© {currentYear} Medical Clinic. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
