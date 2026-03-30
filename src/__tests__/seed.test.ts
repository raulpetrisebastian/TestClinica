import * as fs from "fs"
import * as path from "path"

const root = path.resolve(__dirname, "../..")
const seedPath = path.join(root, "prisma/seed.ts")

function readSeed(): string {
  return fs.readFileSync(seedPath, "utf-8")
}

describe("MRW-028: Seed Data", () => {
  describe("File existence", () => {
    it("has prisma/seed.ts", () => {
      expect(fs.existsSync(seedPath)).toBe(true)
    })

    it("package.json has prisma.seed configured", () => {
      const pkg = JSON.parse(
        fs.readFileSync(path.join(root, "package.json"), "utf-8")
      )
      expect(pkg.prisma).toBeDefined()
      expect(pkg.prisma.seed).toContain("seed.ts")
    })
  })

  describe("Imports and setup", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("imports PrismaClient", () => {
      expect(seed).toMatch(/@prisma\/client/)
    })

    it("imports bcryptjs for password hashing", () => {
      expect(seed).toContain("bcryptjs")
    })

    it("exports or calls a main function", () => {
      expect(seed).toMatch(/async function main|const main\s*=/)
    })
  })

  describe("Idempotency — upsert usage", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("uses upsert for User records (admin and patient)", () => {
      expect(seed).toMatch(/user\.upsert/)
    })

    it("uses upsert for Specialization records", () => {
      expect(seed).toMatch(/specialization\.upsert/)
    })

    it("uses upsert for Doctor records", () => {
      expect(seed).toMatch(/doctor\.upsert/)
    })

    it("uses upsert for ClinicSettings", () => {
      expect(seed).toMatch(/clinicSettings\.upsert/)
    })

    it("uses upsert or createMany/upsert for DoctorSchedule", () => {
      expect(seed).toMatch(/doctorSchedule\.upsert|doctorSchedule\.createMany/)
    })

    it("uses upsert or createMany/upsert for Review", () => {
      expect(seed).toMatch(/review\.upsert|review\.createMany/)
    })

    it("uses upsert or createMany/upsert for GalleryItem", () => {
      expect(seed).toMatch(/galleryItem\.upsert|galleryItem\.createMany/)
    })
  })

  describe("Admin user", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds admin@clinic.com", () => {
      expect(seed).toContain("admin@clinic.com")
    })

    it("admin has ADMIN role", () => {
      expect(seed).toMatch(/role.*ADMIN|ADMIN.*role/)
    })
  })

  describe("Patient user", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds patient@clinic.com", () => {
      expect(seed).toContain("patient@clinic.com")
    })

    it("patient has PATIENT role", () => {
      expect(seed).toMatch(/role.*PATIENT|PATIENT.*role/)
    })
  })

  describe("Specializations", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds Cardiology", () => {
      expect(seed).toContain("Cardiology")
    })

    it("seeds Dermatology", () => {
      expect(seed).toContain("Dermatology")
    })

    it("seeds General Medicine", () => {
      expect(seed).toContain("General Medicine")
    })
  })

  describe("Doctors", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds 3 doctor User records with DOCTOR role", () => {
      const doctorRoleMatches = seed.match(/role.*DOCTOR|DOCTOR.*role/g) ?? []
      expect(doctorRoleMatches.length).toBeGreaterThanOrEqual(3)
    })

    it("each doctor has a bio", () => {
      expect(seed).toMatch(/bio:/)
    })

    it("each doctor has a photo_url", () => {
      expect(seed).toMatch(/photo_url:/)
    })

    it("each doctor has a consultation_price", () => {
      expect(seed).toMatch(/consultation_price:/)
    })
  })

  describe("Doctor schedules", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("includes MONDAY schedule", () => {
      expect(seed).toContain("MONDAY")
    })

    it("includes FRIDAY schedule", () => {
      expect(seed).toContain("FRIDAY")
    })

    it("includes start_time and end_time", () => {
      expect(seed).toMatch(/start_time:/)
      expect(seed).toMatch(/end_time:/)
    })
  })

  describe("Reviews", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds at least 5 reviews", () => {
      const ratingMatches = seed.match(/rating:/g) ?? []
      expect(ratingMatches.length).toBeGreaterThanOrEqual(5)
    })

    it("reviews are published (is_published: true)", () => {
      expect(seed).toContain("is_published: true")
    })

    it("reviews have patient_name and text", () => {
      expect(seed).toMatch(/patient_name:/)
      expect(seed).toMatch(/text:/)
    })
  })

  describe("Gallery items", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds at least 4 gallery items (image_url fields)", () => {
      const imageMatches = seed.match(/image_url:/g) ?? []
      expect(imageMatches.length).toBeGreaterThanOrEqual(4)
    })

    it("gallery items have alt_text", () => {
      expect(seed).toMatch(/alt_text:/)
    })
  })

  describe("ClinicSettings", () => {
    let seed: string

    beforeAll(() => {
      seed = readSeed()
    })

    it("seeds clinic_name", () => {
      expect(seed).toMatch(/clinic_name:/)
    })

    it("seeds phone", () => {
      expect(seed).toMatch(/phone:/)
    })

    it("seeds address", () => {
      expect(seed).toMatch(/address:/)
    })

    it("seeds map_embed_url", () => {
      expect(seed).toMatch(/map_embed_url:/)
    })

    it("seeds opening_hours", () => {
      expect(seed).toMatch(/opening_hours:/)
    })

    it("uses singleton id", () => {
      expect(seed).toContain('"singleton"')
    })
  })
})
