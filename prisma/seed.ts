import { PrismaClient, ReportType, ReportStatus, LabourType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed database while NODE_ENV=production.");
  }

  console.log("🌱 Starting database seeding...");

  // 1. Clean existing data (in order of dependency)
  await prisma.materialConsumed.deleteMany();
  await prisma.materialReceived.deleteMany();
  await prisma.labourPayment.deleteMany();
  await prisma.labourEntry.deleteMany();
  await prisma.report.deleteMany();
  await prisma.siteSupervisor.deleteMany();
  await prisma.site.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organisation.deleteMany();

  console.log("🧹 Cleaned existing database records.");

  // 2. Create Organisation
  const org = await prisma.organisation.create({
    data: {
      name: "Manjummel Builders Pvt Ltd",
      address: "123 Construction Avenue, Kochi, Kerala, 683501",
      logoUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=150&h=150&fit=crop&q=80",
    },
  });
  console.log(`🏢 Created Organisation: ${org.name}`);

  // 3. Create Users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("Password123", salt);

  const superAdmin = await prisma.user.create({
    data: {
      name: "Muhammed Aman",
      email: "aman@manjummel.com",
      passwordHash,
      role: Role.SUPER_ADMIN,
      orgId: org.id,
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: "Alex Project Manager",
      email: "alex@manjummel.com",
      passwordHash,
      role: Role.ADMIN,
      orgId: org.id,
    },
  });

  const supervisor1 = await prisma.user.create({
    data: {
      name: "Suresh Supervisor",
      email: "suresh@manjummel.com",
      passwordHash,
      role: Role.SUPERVISOR,
      orgId: org.id,
    },
  });

  const supervisor2 = await prisma.user.create({
    data: {
      name: "Rajesh Supervisor",
      email: "rajesh@manjummel.com",
      passwordHash,
      role: Role.SUPERVISOR,
      orgId: org.id,
    },
  });

  console.log(`👤 Created Users:
  - Super Admin: ${superAdmin.email}
  - Admin: ${admin.email}
  - Supervisors: ${supervisor1.email}, ${supervisor2.email}`);

  // 4. Create Sites
  const siteA = await prisma.site.create({
    data: {
      name: "Manjummel Residential Villas",
      location: "Eloor Road, Manjummel, Kochi",
      orgId: org.id,
    },
  });

  const siteB = await prisma.site.create({
    data: {
      name: "Kakkanad IT Park Block C",
      location: "Infopark Phase 2, Kakkanad",
      orgId: org.id,
    },
  });

  console.log(`🏗️ Created Sites: ${siteA.name}, ${siteB.name}`);

  // 5. Assign Sites to Supervisors
  await prisma.siteSupervisor.createMany({
    data: [
      { siteId: siteA.id, supervisorId: supervisor1.id },
      { siteId: siteB.id, supervisorId: supervisor2.id },
      { siteId: siteB.id, supervisorId: supervisor1.id }, // supervisor1 works on both sites
    ],
  });
  console.log("🔗 Assigned supervisors to sites.");

  // 6. Create a Daily Report
  const today = new Date();
  const report = await prisma.report.create({
    data: {
      orgId: org.id,
      siteId: siteA.id,
      supervisorId: supervisor1.id,
      reportType: ReportType.DAILY,
      status: ReportStatus.SUBMITTED,
      date: today,
      projectName: "Manjummel Luxury Villas Project",
      location: "Site A - Block 1",
      worksPlanned: "Brickwork for first floor, electrical conduits installation in Block A.",
      worksCompleted: "First floor brickwork 80% completed. Electrical wiring conduit pipe placement done.",
      adminNote: "Please expedite the brickwork to start plastering next week.",

      // Child relations
      labourEntries: {
        createMany: {
          data: [
            {
              slNo: 1,
              customerName: "Subcontractor Aluva Masonry",
              skilledLabour: 4,
              unskilledMale: 6,
              unskilledFemale: 4,
              workDone: "Brickwork laying and mortar preparation",
              remarks: "Progressing well",
            },
            {
              slNo: 2,
              customerName: "Bright Spark Electricals",
              skilledLabour: 2,
              unskilledMale: 1,
              unskilledFemale: 0,
              workDone: "Wall cutting & pipeline laying",
              remarks: "Completed block 1",
            },
          ],
        },
      },

      labourPayments: {
        createMany: {
          data: [
            {
              labourType: LabourType.MALE,
              itemOfWork: "Brickwork Masonry",
              nos: 6,
              rate: 900.0,
              payment: 5400.0,
              remarks: "Paid in cash",
            },
            {
              labourType: LabourType.FEMALE,
              itemOfWork: "Mortar Carrying",
              nos: 4,
              rate: 700.0,
              payment: 2800.0,
              remarks: "Paid in cash",
            },
          ],
        },
      },

      materialsReceived: {
        createMany: {
          data: [
            {
              slNo: 1,
              item: "Ordinary Portland Cement (Ultratech)",
              supplier: "Malabar Traders, Kalamassery",
              qty: "100 bags",
            },
            {
              slNo: 2,
              item: "Red Bricks (Standard size)",
              supplier: "Local Brick Kiln, Perumbavoor",
              qty: "3000 nos",
            },
          ],
        },
      },

      materialsConsumed: {
        createMany: {
          data: [
            {
              slNo: 1,
              item: "Cement",
              consumption: "35 bags",
              work: "Brickwork & column casting prep",
            },
            {
              slNo: 2,
              item: "River Sand / M-Sand",
              consumption: "2 loads",
              work: "Mortar mixing",
            },
          ],
        },
      },
    },
  });

  console.log(`📝 Created Mock Daily Report: ID ${report.id} for ${report.projectName}`);
  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
