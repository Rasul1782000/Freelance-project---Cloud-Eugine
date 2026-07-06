/// <reference types="node" />
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ── Categories ──────────────────────────────────────────────────────────────
  const categories = [
    { name: "Technology",        slug: "technology",      description: "Software, IT, and tech consulting",          icon: "laptop",    sortOrder: 1 },
    { name: "Finance",           slug: "finance",         description: "Financial planning, investment, accounting",  icon: "dollar",    sortOrder: 2 },
    { name: "Marketing",         slug: "marketing",       description: "Digital marketing, branding, SEO",           icon: "megaphone", sortOrder: 3 },
    { name: "Legal",             slug: "legal",           description: "Legal advice, contracts, compliance",         icon: "scale",     sortOrder: 4 },
    { name: "Health & Wellness", slug: "health-wellness", description: "Health coaching, fitness, nutrition",         icon: "heart",     sortOrder: 5 },
    { name: "Career & Coaching", slug: "career-coaching", description: "Career advice, leadership coaching",          icon: "chart",     sortOrder: 6 },
  ];

  for (const cat of categories) {
    await prisma.fitnessCategory.upsert({
      where:  { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log("✅ Categories seeded");

  // ── Platform Commission ──────────────────────────────────────────────────────
  const existingCommission = await prisma.platformCommission.findFirst({ where: { isGlobal: true } });
  if (!existingCommission) {
    await prisma.platformCommission.create({
      data: { name: "Default Platform Commission", percentage: 15, isGlobal: true },
    });
  }
  console.log("✅ Commission seeded");

  // ── Admin ────────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 12);
  await prisma.user.upsert({
    where:  { email: "admin@expertmarketplace.com" },
    update: { password: adminPassword },
    create: {
      email:           "admin@expertmarketplace.com",
      password:        adminPassword,
      name:            "Admin",
      role:            "ADMIN",
      isVerified:      true,
      emailVerifiedAt: new Date(),
    },
  });
  console.log("✅ Admin seeded  →  admin@expertmarketplace.com / admin123");

  // ── Seeker ───────────────────────────────────────────────────────────────────
  const seekerPassword = await bcrypt.hash("seeker123", 12);
  await prisma.user.upsert({
    where:  { email: "seeker@demo.com" },
    update: { password: seekerPassword },
    create: {
      email:           "seeker@demo.com",
      password:        seekerPassword,
      name:            "Jane Seeker",
      role:            "SEEKER",
      isVerified:      true,
      emailVerifiedAt: new Date(),
      bio:             "Looking for expert advice to grow my startup.",
      fitnessGoals:    JSON.stringify(["career_growth", "startup_strategy"]),
      fitnessLevel:    "INTERMEDIATE",
    },
  });
  console.log("✅ Seeker seeded  →  seeker@demo.com / seeker123");

  // ── Buyer (Client) ──────────────────────────────────────────────────────────
  const buyerPassword = await bcrypt.hash("buyer123", 12);
  const buyerUser = await prisma.user.upsert({
    where:  { email: "buyer@demo.com" },
    update: { password: buyerPassword, role: "BUYER", accessCode: "BUYER2024" },
    create: {
      email:           "buyer@demo.com",
      password:        buyerPassword,
      name:            "Alex Buyer",
      role:            "BUYER",
      isVerified:      true,
      emailVerifiedAt: new Date(),
      accessCode:      "BUYER2024",
      bio:             "Business owner seeking financial and legal consultation.",
      fitnessGoals:    JSON.stringify(["financial_planning", "legal_compliance"]),
      fitnessLevel:    "BEGINNER",
      phone:           "+1-555-0102",
    },
  });

  // Create ClientProfile for the buyer
  const existingBuyerProfile = await prisma.clientProfile.findUnique({ where: { userId: buyerUser.id } });
  if (!existingBuyerProfile) {
    await prisma.clientProfile.create({
      data: {
        userId:             buyerUser.id,
        injuries:           JSON.stringify([]),
        availableEquipment: JSON.stringify(["laptop", "phone", "internet"]),
      },
    });
  }
  console.log("✅ Buyer seeded  →  buyer@demo.com / buyer123");

  // ── Expert ───────────────────────────────────────────────────────────────────
  const expertPassword = await bcrypt.hash("expert123", 12);
  const expertUser = await prisma.user.upsert({
    where:  { email: "expert@demo.com" },
    update: { password: expertPassword },
    create: {
      email:           "expert@demo.com",
      password:        expertPassword,
      name:            "John Expert",
      role:            "EXPERT",
      isVerified:      true,
      emailVerifiedAt: new Date(),
      bio:             "Senior software engineer with 10+ years in full-stack development.",
    },
  });
  console.log("✅ Expert seeded  →  expert@demo.com / expert123");

  // ── Expert Profile ────────────────────────────────────────────────────────
  const existingExpertProfile = await prisma.expertProfile.findUnique({ where: { userId: expertUser.id } });
  if (!existingExpertProfile) {
    const expertProfile = await prisma.expertProfile.create({
      data: {
        userId:              expertUser.id,
        bio:                 "Senior software engineer with 10+ years in full-stack development. Expert in React Native, Node.js, and cloud architecture.",
        yearsOfExperience:   10,
        company:             "TechConsult Pro",
        location:            "San Francisco, CA",
        languages:           JSON.stringify(["English", "Spanish"]),
        website:             "https://johnexpert.dev",
        linkedIn:            "https://linkedin.com/in/johnexpert",
        certifications:      JSON.stringify(["AWS Certified Solutions Architect", "Google Cloud Professional"]),
        categories:          JSON.stringify([1, 2]),
        rating:              4.8,
        totalConsultations:  38,
        totalReviews:        24,
        responseTime:        2,
        hourlyRate:          150,
      },
    });

    await prisma.expertVerification.create({
      data: {
        expertId:   expertProfile.id,
        status:     "APPROVED",
        reviewedAt: new Date(),
        reviewNote: "All documents verified.",
      },
    });

    // Weekly availability Mon–Fri 09:00–17:00
    for (const day of [1, 2, 3, 4, 5]) {
      await prisma.weeklyAvailability.create({
        data: { expertId: expertProfile.id, dayOfWeek: day, startTime: "09:00", endTime: "17:00" },
      });
    }

    console.log("✅ Expert profile, verification & availability seeded");
  } else {
    console.log("ℹ️  Expert profile already exists – skipping");
  }

  // ── Trainer Profile ────────────────────────────────────────────────────────
  const existingProfile = await prisma.trainerProfile.findUnique({ where: { userId: expertUser.id } });
  if (!existingProfile) {
    const profile = await prisma.trainerProfile.create({
      data: {
        userId:              expertUser.id,
        bio:                 "I help startups and enterprises build scalable software. Specialised in React Native, Node.js, and cloud architecture.",
        yearsOfExperience:   10,
        location:            "San Francisco, CA",
        languages:           JSON.stringify(["English", "Spanish"]),
        website:             "https://johnexpert.dev",
        certifications:      JSON.stringify(["AWS Certified Solutions Architect", "Google Cloud Professional"]),
        specializations:     JSON.stringify(["React Native", "Node.js", "Cloud Architecture"]),
        trainingStyle:       "Consultative",
        trainingFormats:     JSON.stringify(["video", "text", "audio"]),
        hourlyRate:          150,
        rating:              4.8,
        totalReviews:        24,
        totalSessions:       38,
        totalClients:        15,
      },
    });

    // Verification – mark as APPROVED so the expert is visible
    await prisma.trainerVerification.create({
      data: {
        trainerId:  profile.id,
        status:     "APPROVED",
        reviewedAt: new Date(),
        reviewNote: "All documents verified.",
      },
    });

    // Weekly availability Mon–Fri 09:00–17:00 (dayOfWeek as Int: 1=Monday, 5=Friday)
    const days = [1, 2, 3, 4, 5]; // Mon–Fri
    for (const day of days) {
      await prisma.weeklyAvailability.create({
        data: { trainerId: profile.id, dayOfWeek: day, startTime: "09:00", endTime: "17:00" },
      });
    }

    console.log("✅ Trainer profile, verification & availability seeded");
  } else {
    console.log("ℹ️  Trainer profile already exists – skipping");
  }

  console.log("\n🎉 Seed complete!");
  console.log("Admin   →  admin@expertmarketplace.com  /  admin123");
  console.log("Seeker  →  seeker@demo.com              /  seeker123");
  console.log("Buyer   →  buyer@demo.com               /  buyer123");
  console.log("Expert  →  expert@demo.com              /  expert123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
