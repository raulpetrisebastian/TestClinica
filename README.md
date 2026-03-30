# HealthFirst Medical Clinic

A full-stack medical clinic management system built with Next.js 14 App Router. Patients can browse doctors and book appointments online; doctors manage their schedules and mark appointment outcomes; administrators oversee the entire platform through a management dashboard.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14.2 (App Router, React Server Components) |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 3 + shadcn/ui component library |
| Database | PostgreSQL (via Prisma ORM 5) |
| Authentication | NextAuth v4 (credentials provider, JWT sessions) |
| Email | Console logging in development; Nodemailer / Resend in production |
| Font | Inter (Google Fonts) |

## Features

### Patient Portal
- Browse doctors by specialization
- Book appointments with an interactive multi-step wizard
- View upcoming and past appointments
- Cancel upcoming confirmed appointments
- Manage account profile (name, phone, date of birth)
- Delete account (soft delete with appointment cancellation)

### Doctor Portal
- Dashboard showing today's appointments and upcoming count
- Mark appointments as COMPLETED or NO_SHOW

### Admin Panel
- Dashboard with clinic statistics and appointment overview
- User management (browse users, soft-delete users)
- Doctor management (create, edit, activate/deactivate doctors, manage weekly schedules)
- Appointment management (view all appointments, update status, delete)

### Public Pages
- Home page with clinic overview, services, testimonials, gallery
- Services page with specialization cards and price ranges
- Doctors directory with filter by specialization
- Booking flow (requires authentication)
- Contact page with clinic information and contact form
- Reviews page (published patient reviews)
- Gallery page

## Prerequisites

- Node.js 20 LTS (see `.nvmrc` or use `fnm`)
- PostgreSQL 14+ running locally or a hosted connection string

## Setup Instructions

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd medical-clinic
npm install
```

### 2. Configure environment variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your actual values — see the [Environment Variables](#environment-variables) section below for details.

### 3. Run database migrations

```bash
npx prisma migrate deploy
```

For local development, you can also use:

```bash
npx prisma migrate dev
```

### 4. Seed the database

Populate the database with sample data (doctors, specializations, reviews, clinic settings, and test user accounts):

```bash
npx prisma db seed
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Run Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server on port 3000 |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server (requires a build first) |
| `npm run lint` | Run ESLint on the codebase |
| `npm test` | Run the Jest test suite |
| `npx prisma migrate dev` | Create and apply new database migrations |
| `npx prisma migrate deploy` | Apply pending migrations in production |
| `npx prisma db seed` | Seed the database with sample data |
| `npx prisma studio` | Open Prisma Studio to browse the database |

## Environment Variables

Copy `.env.example` to `.env` and configure the following variables:

### Required

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/medical_clinic?schema=public` |
| `NEXTAUTH_SECRET` | Secret key used to sign JWT tokens. Generate with: `openssl rand -base64 32` | `your-secret-key` |
| `NEXTAUTH_URL` | The canonical URL of the application (required in production) | `http://localhost:3000` |

### Optional — Email

In development, emails are logged to the console. In production, configure one of the following transports:

**SMTP (via Nodemailer):**

| Variable | Description |
|---|---|
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP port (default: 587) |
| `SMTP_USER` | SMTP authentication username |
| `SMTP_PASS` | SMTP authentication password |
| `EMAIL_FROM` | Sender address (default: `noreply@clinic.com`) |

**Resend API (alternative):**

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) |

> Note: Nodemailer is an optional production dependency. Install it with `npm install nodemailer @types/nodemailer` before deploying to production with SMTP transport.

## Seed Data

After running `npx prisma db seed`, the following accounts are created. All accounts use the same password: `password`

### User Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@clinic.com` | `password` |
| Patient | `patient@clinic.com` | `password` |
| Doctor | `dr.smith@clinic.com` | `password` |
| Doctor | `dr.garcia@clinic.com` | `password` |
| Doctor | `dr.chen@clinic.com` | `password` |

### Doctor Profiles

| Doctor | Specialization | Consultation Price |
|---|---|---|
| Dr. James Smith | Cardiology | $150.00 |
| Dr. Maria Garcia | Dermatology | $120.00 |
| Dr. Li Chen | General Medicine | $90.00 |

All seeded doctors have Monday–Friday schedules from 09:00–17:00 with 30-minute appointment slots.

### Other Seed Data

- 3 specializations: Cardiology, Dermatology, General Medicine
- 5 published patient reviews
- 5 gallery images (placeholder images from placehold.co)
- 1 clinic settings record (clinic name, address, phone, email, opening hours)

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Login and register pages
│   ├── (public)/         # Public pages (home, services, doctors, booking, contact, reviews, gallery)
│   ├── patient/          # Patient portal (appointments, account)
│   ├── doctor/           # Doctor portal (dashboard)
│   ├── admin/            # Admin panel (dashboard, users, doctors, appointments)
│   └── api/              # API route handlers
│       ├── auth/         # NextAuth handler
│       ├── appointments/ # Patient booking endpoint
│       ├── availability/ # Slot availability endpoint
│       ├── doctors/      # Public doctors listing
│       ├── contact/      # Contact form endpoint
│       ├── patient/      # Patient-scoped endpoints
│       ├── doctor/       # Doctor-scoped endpoints
│       └── admin/        # Admin-scoped endpoints
├── components/
│   ├── layout/           # Navbar, Footer, Providers
│   ├── shared/           # Reusable UI components (HeroSection, ReviewCard, etc.)
│   ├── ui/               # shadcn/ui primitives (Button, Toast)
│   ├── patient/          # Patient-specific components
│   └── contact/          # Contact form component
├── lib/
│   ├── auth/             # NextAuth config and session helpers
│   ├── availability/     # Slot generation engine
│   ├── db/               # Prisma client singleton
│   ├── email/            # Email abstraction layer
│   ├── rbac/             # Role-based access control helpers
│   └── validators/       # Pure TypeScript form validators
├── hooks/                # Custom React hooks (useToast)
└── types/                # TypeScript type extensions (next-auth augmentation)
prisma/
├── schema.prisma         # Prisma data model
└── seed.ts               # Database seed script
```

## Data Models

| Model | Description |
|---|---|
| `User` | All users (PATIENT, DOCTOR, ADMIN roles). Soft-delete via `deleted_at`. |
| `Doctor` | Doctor profile and clinical data. Links to User via optional `user_id`. |
| `DoctorSchedule` | Weekly availability per doctor (one schedule entry per weekday). |
| `Specialization` | Medical specializations (Cardiology, Dermatology, etc.). |
| `Appointment` | Booked appointments. Unique constraint on `(doctor_id, start_datetime)`. |
| `Review` | Patient reviews. Published reviews appear on the `/reviews` page. |
| `GalleryItem` | Clinic photo gallery items. |
| `ClinicSettings` | Singleton record storing clinic name, address, and opening hours. |

## Authentication and Roles

Authentication uses NextAuth v4 with a credentials provider and JWT session strategy. There are three roles:

- **PATIENT** — Can book appointments, view their own appointments and profile.
- **DOCTOR** — Can view their dashboard and update appointment outcomes (COMPLETED / NO_SHOW).
- **ADMIN** — Full management access to users, doctors, and appointments.

Route protection uses two layers (AD-016):
1. Edge middleware (`src/middleware.ts`) checks the JWT token role for `/patient/*`, `/doctor/*`, and `/admin/*` paths.
2. API route handlers use `requireRole()` from `src/lib/rbac/` for server-side verification.

## Development Notes

- All times are stored in UTC in the database.
- Email sending in development logs to the console — no external service required.
- Nodemailer is a dynamic `require()` in the production code path only, so it does not need to be installed for development or testing.
- Double-booking is prevented by a unique DB constraint on `(doctor_id, start_datetime)` combined with a Prisma transaction re-check at booking creation time.
- The seed script uses `upsert` so it can be run multiple times safely without duplicating data.
