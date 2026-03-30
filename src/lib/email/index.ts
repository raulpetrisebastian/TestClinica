// ─── Types ────────────────────────────────────────────────────────────────────

export interface SendEmailParams {
  to: string
  subject: string
  html: string
}

/** Minimal appointment data needed to build the confirmation email. */
export interface ConfirmationAppointment {
  id: string
  appointment_date: Date
  appointment_time: string // HH:mm
}

/** Minimal patient data needed for the confirmation email. */
export interface ConfirmationPatient {
  email: string
  full_name: string
}

/** Minimal doctor data needed for the confirmation email. */
export interface ConfirmationDoctor {
  full_name: string
  specialization?: { name: string } | null
}

// ─── Core send function ───────────────────────────────────────────────────────

/**
 * Send an email.
 *
 * - In non-production environments (NODE_ENV !== "production") the email is
 *   logged to the console instead of being sent via SMTP/API. No external
 *   dependency is required for local development.
 * - In production, this function should be extended to use Nodemailer or Resend
 *   configured via SMTP_* / RESEND_API_KEY environment variables.
 *
 * Sender address: EMAIL_FROM env var (falls back to "noreply@clinic.com").
 */
export async function sendEmail(params: SendEmailParams): Promise<void> {
  const { to, subject, html } = params
  const from = process.env.EMAIL_FROM ?? "noreply@clinic.com"

  if (process.env.NODE_ENV !== "production") {
    // Dev / test mode — log to console, no real SMTP call
    console.log("[Email] Dev mode — would send email:")
    console.log(`  From:    ${from}`)
    console.log(`  To:      ${to}`)
    console.log(`  Subject: ${subject}`)
    console.log(`  HTML:    ${html}`)
    return
  }

  // Production: send via configured transport.
  // Requires SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS env vars
  // or RESEND_API_KEY for the Resend API transport.
  //
  // Using dynamic require so that nodemailer is only loaded in production,
  // keeping the test environment free of the optional dependency.
  //
  // To enable: add nodemailer to package.json dependencies and set SMTP_* env vars.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any
    const nodemailer = require("nodemailer") as any
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    await transporter.sendMail({ from, to, subject, html })
  } catch (err) {
    // Log but do not re-throw — callers are expected to handle email failures
    // gracefully (booking must succeed even if email delivery fails).
    console.error("[Email] Failed to send email:", err)
    throw err
  }
}

// ─── Booking confirmation template ───────────────────────────────────────────

/**
 * Builds and sends a booking confirmation email to the patient.
 *
 * The email includes:
 *  - Doctor full_name
 *  - Doctor specialization (if available)
 *  - Appointment date (formatted as YYYY-MM-DD)
 *  - Appointment time (HH:mm)
 *
 * Failures are NOT swallowed here; the caller (appointments route) is
 * responsible for catching and logging any error so the booking response
 * is unaffected.
 */
export async function sendBookingConfirmation(
  appointment: ConfirmationAppointment,
  patient: ConfirmationPatient,
  doctor: ConfirmationDoctor
): Promise<void> {
  const dateStr = appointment.appointment_date.toISOString().slice(0, 10)
  const specializationLine = doctor.specialization?.name
    ? `<p><strong>Specialization:</strong> ${doctor.specialization.name}</p>`
    : ""

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Appointment Confirmation</h2>
      <p>Dear ${patient.full_name},</p>
      <p>Your appointment has been confirmed. Details below:</p>
      <hr />
      <p><strong>Doctor:</strong> ${doctor.full_name}</p>
      ${specializationLine}
      <p><strong>Date:</strong> ${dateStr}</p>
      <p><strong>Time:</strong> ${appointment.appointment_time}</p>
      <hr />
      <p>If you need to cancel or reschedule, please contact us as soon as possible.</p>
      <p>Thank you for choosing our clinic.</p>
    </div>
  `.trim()

  await sendEmail({
    to: patient.email,
    subject: "Appointment Confirmation",
    html,
  })
}
