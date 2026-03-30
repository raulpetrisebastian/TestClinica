# Glossary

| Term | Definition |
|------|-----------|
| Patient | A registered user with role `PATIENT` who books appointments |
| Doctor | A clinic professional with a profile in the `doctors` table; may also have a `users` entry for login |
| Admin | A user with role `ADMIN` who manages the entire system |
| Specialization | A medical specialty (e.g., Cardiology, Dermatology) that doctors belong to |
| DoctorSchedule | Weekly recurring availability pattern for a doctor (weekday + time range + slot duration) |
| Slot | A computed available time window derived from DoctorSchedule minus booked appointments |
| Appointment | A confirmed booking linking a patient, doctor, specialization, date, and time |
| ClinicSettings | Singleton config record holding clinic name, contact info, timezone, map URL |
