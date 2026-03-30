import { PrismaClient } from "@prisma/client"
import bcryptjs from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("Seeding database...")

  // ─── Passwords ────────────────────────────────────────────
  const passwordHash = await bcryptjs.hash("password", 12)

  // ─── Admin user ───────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: "admin@clinic.com" },
    update: {},
    create: {
      full_name: "Admin User",
      email: "admin@clinic.com",
      password_hash: passwordHash,
      role: "ADMIN",
    },
  })
  console.log(`Upserted admin: ${admin.email}`)

  // ─── Patient user ─────────────────────────────────────────
  const patient = await prisma.user.upsert({
    where: { email: "patient@clinic.com" },
    update: {},
    create: {
      full_name: "Sample Patient",
      email: "patient@clinic.com",
      password_hash: passwordHash,
      role: "PATIENT",
      phone: "+1-555-0100",
    },
  })
  console.log(`Upserted patient: ${patient.email}`)

  // ─── Doctor user accounts ─────────────────────────────────
  const doctorUser1 = await prisma.user.upsert({
    where: { email: "dr.smith@clinic.com" },
    update: {},
    create: {
      full_name: "Dr. James Smith",
      email: "dr.smith@clinic.com",
      password_hash: passwordHash,
      role: "DOCTOR",
      phone: "+1-555-0201",
    },
  })

  const doctorUser2 = await prisma.user.upsert({
    where: { email: "dr.garcia@clinic.com" },
    update: {},
    create: {
      full_name: "Dr. Maria Garcia",
      email: "dr.garcia@clinic.com",
      password_hash: passwordHash,
      role: "DOCTOR",
      phone: "+1-555-0202",
    },
  })

  const doctorUser3 = await prisma.user.upsert({
    where: { email: "dr.chen@clinic.com" },
    update: {},
    create: {
      full_name: "Dr. Li Chen",
      email: "dr.chen@clinic.com",
      password_hash: passwordHash,
      role: "DOCTOR",
      phone: "+1-555-0203",
    },
  })
  console.log("Upserted doctor user accounts")

  // ─── Specializations ──────────────────────────────────────
  const cardiology = await prisma.specialization.upsert({
    where: { name: "Cardiology" },
    update: {},
    create: {
      name: "Cardiology",
      description:
        "Diagnosis and treatment of heart diseases and cardiovascular conditions.",
    },
  })

  const dermatology = await prisma.specialization.upsert({
    where: { name: "Dermatology" },
    update: {},
    create: {
      name: "Dermatology",
      description:
        "Diagnosis and treatment of skin, hair, and nail conditions.",
    },
  })

  const generalMedicine = await prisma.specialization.upsert({
    where: { name: "General Medicine" },
    update: {},
    create: {
      name: "General Medicine",
      description:
        "Primary care and general health consultations for patients of all ages.",
    },
  })
  console.log("Upserted specializations")

  // ─── Doctor profiles ──────────────────────────────────────
  const doctor1 = await prisma.doctor.upsert({
    where: { user_id: doctorUser1.id },
    update: {},
    create: {
      user_id: doctorUser1.id,
      full_name: "Dr. James Smith",
      email: "dr.smith@clinic.com",
      phone: "+1-555-0201",
      specialization_id: cardiology.id,
      bio: "Dr. James Smith is a board-certified cardiologist with over 15 years of experience in interventional cardiology and heart failure management. He completed his fellowship at Johns Hopkins Hospital.",
      photo_url: "https://placehold.co/400x400?text=Dr+Smith",
      consultation_price: 150.0,
      is_active: true,
    },
  })

  const doctor2 = await prisma.doctor.upsert({
    where: { user_id: doctorUser2.id },
    update: {},
    create: {
      user_id: doctorUser2.id,
      full_name: "Dr. Maria Garcia",
      email: "dr.garcia@clinic.com",
      phone: "+1-555-0202",
      specialization_id: dermatology.id,
      bio: "Dr. Maria Garcia is a dermatologist specializing in cosmetic and medical dermatology. With 10 years of practice, she is known for her expertise in skin cancer detection and advanced cosmetic treatments.",
      photo_url: "https://placehold.co/400x400?text=Dr+Garcia",
      consultation_price: 120.0,
      is_active: true,
    },
  })

  const doctor3 = await prisma.doctor.upsert({
    where: { user_id: doctorUser3.id },
    update: {},
    create: {
      user_id: doctorUser3.id,
      full_name: "Dr. Li Chen",
      email: "dr.chen@clinic.com",
      phone: "+1-555-0203",
      specialization_id: generalMedicine.id,
      bio: "Dr. Li Chen is a family medicine physician dedicated to providing comprehensive primary care. She has 8 years of experience treating patients across all age groups and managing chronic conditions.",
      photo_url: "https://placehold.co/400x400?text=Dr+Chen",
      consultation_price: 90.0,
      is_active: true,
    },
  })
  console.log("Upserted doctor profiles")

  // ─── Doctor schedules (Mon–Fri, 09:00–17:00) ──────────────
  const weekdays = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
  ] as const

  for (const doctor of [doctor1, doctor2, doctor3]) {
    for (const weekday of weekdays) {
      await prisma.doctorSchedule.upsert({
        where: { doctor_id_weekday: { doctor_id: doctor.id, weekday } },
        update: {},
        create: {
          doctor_id: doctor.id,
          weekday,
          start_time: "09:00",
          end_time: "17:00",
          slot_duration_minutes: 30,
          is_active: true,
        },
      })
    }
  }
  console.log("Upserted doctor schedules")

  // ─── Reviews ──────────────────────────────────────────────
  const reviewsData = [
    {
      patient_name: "Alice Johnson",
      rating: 5,
      text: "Dr. Smith is an exceptional cardiologist. He took the time to explain my condition thoroughly and provided a clear treatment plan. I feel much more confident about my heart health now.",
      is_published: true,
    },
    {
      patient_name: "Robert Martinez",
      rating: 5,
      text: "Dr. Garcia completely transformed my skin. After years of struggling with acne, her treatment has made a world of difference. Highly professional and knowledgeable.",
      is_published: true,
    },
    {
      patient_name: "Susan Lee",
      rating: 4,
      text: "Dr. Chen is a wonderful primary care physician. She listens attentively and always follows up. The clinic is clean and the staff is friendly.",
      is_published: true,
    },
    {
      patient_name: "David Thompson",
      rating: 5,
      text: "I had a great experience at the clinic. The appointment booking was easy, wait times were short, and the care was outstanding. I will definitely be returning.",
      is_published: true,
    },
    {
      patient_name: "Jennifer Wilson",
      rating: 4,
      text: "The team here is very professional and caring. Dr. Smith diagnosed my condition quickly and the follow-up care has been excellent. I recommend this clinic to everyone.",
      is_published: true,
    },
  ]

  for (const review of reviewsData) {
    await prisma.review.upsert({
      where: {
        id: `seed-review-${reviewsData.indexOf(review) + 1}`,
      },
      update: {},
      create: {
        id: `seed-review-${reviewsData.indexOf(review) + 1}`,
        patient_name: review.patient_name,
        rating: review.rating,
        text: review.text,
        is_published: review.is_published,
      },
    })
  }
  console.log("Upserted reviews")

  // ─── Gallery items ────────────────────────────────────────
  const galleryData = [
    {
      id: "seed-gallery-1",
      image_url: "https://placehold.co/800x600?text=Clinic+Reception",
      alt_text: "Clinic reception area",
      sort_order: 1,
    },
    {
      id: "seed-gallery-2",
      image_url: "https://placehold.co/800x600?text=Consultation+Room",
      alt_text: "Modern consultation room",
      sort_order: 2,
    },
    {
      id: "seed-gallery-3",
      image_url: "https://placehold.co/800x600?text=Medical+Equipment",
      alt_text: "State-of-the-art medical equipment",
      sort_order: 3,
    },
    {
      id: "seed-gallery-4",
      image_url: "https://placehold.co/800x600?text=Waiting+Area",
      alt_text: "Comfortable waiting area",
      sort_order: 4,
    },
    {
      id: "seed-gallery-5",
      image_url: "https://placehold.co/800x600?text=Laboratory",
      alt_text: "On-site laboratory",
      sort_order: 5,
    },
  ]

  for (const item of galleryData) {
    await prisma.galleryItem.upsert({
      where: { id: item.id },
      update: {},
      create: {
        id: item.id,
        image_url: item.image_url,
        alt_text: item.alt_text,
        sort_order: item.sort_order,
        is_visible: true,
      },
    })
  }
  console.log("Upserted gallery items")

  // ─── ClinicSettings (singleton) ───────────────────────────
  await prisma.clinicSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      clinic_name: "HealthFirst Medical Clinic",
      phone: "+1-555-0100",
      email: "info@healthfirst.clinic",
      address: "123 Medical Drive, Suite 100, Health City, HC 10001",
      map_embed_url:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.0!2d-122.4194!3d37.7749",
      opening_hours: JSON.stringify({
        monday: "09:00 - 17:00",
        tuesday: "09:00 - 17:00",
        wednesday: "09:00 - 17:00",
        thursday: "09:00 - 17:00",
        friday: "09:00 - 17:00",
        saturday: "Closed",
        sunday: "Closed",
      }),
      timezone: "UTC",
    },
  })
  console.log("Upserted clinic settings")

  console.log("Seeding complete.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
