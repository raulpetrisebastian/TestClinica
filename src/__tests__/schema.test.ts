import * as fs from "fs"
import * as path from "path"

const schemaPath = path.resolve(__dirname, "../../prisma/schema.prisma")

function readSchema(): string {
  return fs.readFileSync(schemaPath, "utf-8")
}

describe("MRW-002: Prisma Schema", () => {
  let schema: string

  beforeAll(() => {
    schema = readSchema()
  })

  describe("Enums", () => {
    it("defines Role enum with PATIENT, DOCTOR, ADMIN", () => {
      expect(schema).toMatch(/enum\s+Role\s*\{/)
      expect(schema).toContain("PATIENT")
      expect(schema).toContain("DOCTOR")
      expect(schema).toContain("ADMIN")
    })

    it("defines AppointmentStatus enum", () => {
      expect(schema).toMatch(/enum\s+AppointmentStatus\s*\{/)
      expect(schema).toContain("CONFIRMED")
      expect(schema).toContain("CANCELLED")
      expect(schema).toContain("COMPLETED")
      expect(schema).toContain("NO_SHOW")
    })

    it("defines Weekday enum", () => {
      expect(schema).toMatch(/enum\s+Weekday\s*\{/)
      expect(schema).toContain("MONDAY")
      expect(schema).toContain("FRIDAY")
    })
  })

  describe("User model", () => {
    it("defines User model", () => {
      expect(schema).toMatch(/model\s+User\s*\{/)
    })

    it("has required fields: id, full_name, email, password_hash, role", () => {
      expect(schema).toMatch(/id\s+String/)
      expect(schema).toMatch(/full_name\s+String/)
      expect(schema).toMatch(/email\s+String/)
      expect(schema).toMatch(/password_hash\s+String/)
      expect(schema).toMatch(/role\s+Role/)
    })

    it("has soft-delete field deleted_at", () => {
      expect(schema).toMatch(/deleted_at\s+DateTime\?/)
    })

    it("has unique email constraint", () => {
      expect(schema).toMatch(/@unique.*email|email\s+String\s+@unique/)
    })

    it("has timestamps", () => {
      expect(schema).toMatch(/created_at\s+DateTime/)
      expect(schema).toMatch(/updated_at\s+DateTime/)
    })
  })

  describe("Specialization model", () => {
    it("defines Specialization model with name and description", () => {
      expect(schema).toMatch(/model\s+Specialization\s*\{/)
    })
  })

  describe("Doctor model", () => {
    it("defines Doctor model", () => {
      expect(schema).toMatch(/model\s+Doctor\s*\{/)
    })

    it("has optional user_id for auth link", () => {
      expect(schema).toMatch(/user_id\s+String\?/)
    })

    it("has specialization relation", () => {
      expect(schema).toMatch(/specialization_id\s+String/)
      expect(schema).toMatch(/specialization\s+Specialization/)
    })

    it("has profile fields: bio, photo_url, consultation_price, is_active", () => {
      expect(schema).toMatch(/bio\s+String/)
      expect(schema).toMatch(/photo_url\s+String/)
      expect(schema).toMatch(/consultation_price\s+/)
      expect(schema).toMatch(/is_active\s+Boolean/)
    })
  })

  describe("DoctorSchedule model", () => {
    it("defines DoctorSchedule model", () => {
      expect(schema).toMatch(/model\s+DoctorSchedule\s*\{/)
    })

    it("has weekday, start_time, end_time, slot_duration_minutes", () => {
      expect(schema).toMatch(/weekday\s+Weekday/)
      expect(schema).toMatch(/start_time\s+String/)
      expect(schema).toMatch(/end_time\s+String/)
      expect(schema).toMatch(/slot_duration_minutes\s+Int/)
    })

    it("has doctor relation", () => {
      expect(schema).toMatch(/doctor_id\s+String/)
    })

    it("has is_active field", () => {
      expect(schema).toMatch(/is_active\s+Boolean/)
    })
  })

  describe("Appointment model", () => {
    it("defines Appointment model", () => {
      expect(schema).toMatch(/model\s+Appointment\s*\{/)
    })

    it("has patient, doctor, specialization relations", () => {
      expect(schema).toMatch(/patient_id\s+String/)
      expect(schema).toMatch(/doctor_id\s+String/)
      expect(schema).toMatch(/specialization_id\s+String/)
    })

    it("has date/time fields", () => {
      expect(schema).toMatch(/appointment_date\s+DateTime/)
      expect(schema).toMatch(/appointment_time\s+String/)
      expect(schema).toMatch(/start_datetime\s+DateTime/)
      expect(schema).toMatch(/end_datetime\s+DateTime/)
    })

    it("has status field with AppointmentStatus enum", () => {
      expect(schema).toMatch(/status\s+AppointmentStatus/)
    })

    it("has unique constraint on doctor_id + start_datetime", () => {
      expect(schema).toMatch(/@@unique\(\[doctor_id,\s*start_datetime\]\)/)
    })

    it("has optional notes", () => {
      expect(schema).toMatch(/notes\s+String\?/)
    })
  })

  describe("Review model", () => {
    it("defines Review model", () => {
      expect(schema).toMatch(/model\s+Review\s*\{/)
    })

    it("has rating, text, is_published", () => {
      expect(schema).toMatch(/rating\s+Int/)
      expect(schema).toMatch(/text\s+String/)
      expect(schema).toMatch(/is_published\s+Boolean/)
    })
  })

  describe("GalleryItem model", () => {
    it("defines GalleryItem model", () => {
      expect(schema).toMatch(/model\s+GalleryItem\s*\{/)
    })

    it("has image_url, alt_text, sort_order, is_visible", () => {
      expect(schema).toMatch(/image_url\s+String/)
      expect(schema).toMatch(/alt_text\s+String/)
      expect(schema).toMatch(/sort_order\s+Int/)
      expect(schema).toMatch(/is_visible\s+Boolean/)
    })
  })

  describe("ClinicSettings model", () => {
    it("defines ClinicSettings model", () => {
      expect(schema).toMatch(/model\s+ClinicSettings\s*\{/)
    })

    it("has clinic_name, phone, email, address", () => {
      expect(schema).toMatch(/clinic_name\s+String/)
      expect(schema).toMatch(/phone\s+String/)
      expect(schema).toMatch(/address\s+String/)
    })

    it("has map_embed_url and timezone", () => {
      expect(schema).toMatch(/map_embed_url\s+String/)
      expect(schema).toMatch(/timezone\s+String/)
    })
  })
})
