import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

const password = await bcrypt.hash("Password123", 12);

const users = [
  { name: "Demo Admin", email: "demo.admin@wastewise.ng", phone: "08000000101", role: "ADMIN" },
  { name: "Demo Resident", email: "demo.resident@wastewise.ng", phone: "08000000102", role: "RESIDENT" },
  { name: "Demo Business", email: "demo.business@wastewise.ng", phone: "08000000103", role: "BUSINESS" },
  { name: "Demo Driver", email: "demo.driver@wastewise.ng", phone: "08000000104", role: "DRIVER" }
];

for (const user of users) {
  const saved = await prisma.user.upsert({
    where: { email: user.email },
    update: { role: user.role, emailVerified: true },
    create: {
      ...user,
      password,
      emailVerified: true,
      state: "Lagos",
      lga: "Lekki",
      address: "Demo service address"
    }
  });

  if (user.role === "DRIVER") {
    await prisma.driver.upsert({
      where: { userId: saved.id },
      update: { vehicle: "Mini compactor truck", plateNumber: "LAG-204WW", available: true },
      create: { userId: saved.id, vehicle: "Mini compactor truck", plateNumber: "LAG-204WW", available: true }
    });
  }

  if (user.role === "BUSINESS") {
    const lekki = await prisma.businessLocation.upsert({
      where: { id: "demo-business-location-lekki" },
      update: {
        userId: saved.id,
        name: "Lekki Restaurant Branch",
        contactPerson: "Operations Manager",
        contactPhone: "08000000103",
        address: "Admiralty Way, Lekki Phase 1",
        state: "Lagos",
        lga: "Lekki",
        lat: 6.4474,
        lng: 3.4723,
        notes: "Use rear service gate for waste pickup."
      },
      create: {
        id: "demo-business-location-lekki",
        userId: saved.id,
        name: "Lekki Restaurant Branch",
        contactPerson: "Operations Manager",
        contactPhone: "08000000103",
        address: "Admiralty Way, Lekki Phase 1",
        state: "Lagos",
        lga: "Lekki",
        lat: 6.4474,
        lng: 3.4723,
        notes: "Use rear service gate for waste pickup."
      }
    });

    const ikeja = await prisma.businessLocation.upsert({
      where: { id: "demo-business-location-ikeja" },
      update: {
        userId: saved.id,
        name: "Ikeja Office",
        contactPerson: "Facility Lead",
        contactPhone: "08000000113",
        address: "Allen Avenue, Ikeja",
        state: "Lagos",
        lga: "Ikeja",
        lat: 6.6018,
        lng: 3.3515,
        notes: "Security desk should call facility lead on arrival."
      },
      create: {
        id: "demo-business-location-ikeja",
        userId: saved.id,
        name: "Ikeja Office",
        contactPerson: "Facility Lead",
        contactPhone: "08000000113",
        address: "Allen Avenue, Ikeja",
        state: "Lagos",
        lga: "Ikeja",
        lat: 6.6018,
        lng: 3.3515,
        notes: "Security desk should call facility lead on arrival."
      }
    });

    await prisma.recurringSchedule.upsert({
      where: { id: "demo-schedule-lekki-weekly" },
      update: {
        userId: saved.id,
        businessLocationId: lekki.id,
        wasteType: "Bulk commercial",
        quantity: "8 bins",
        frequency: "WEEKLY",
        preferredDay: "Monday",
        preferredTime: "09:00",
        active: true
      },
      create: {
        id: "demo-schedule-lekki-weekly",
        userId: saved.id,
        businessLocationId: lekki.id,
        wasteType: "Bulk commercial",
        quantity: "8 bins",
        frequency: "WEEKLY",
        preferredDay: "Monday",
        preferredTime: "09:00",
        active: true,
        nextRunAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      }
    });

    await prisma.recurringSchedule.upsert({
      where: { id: "demo-schedule-ikeja-recycling" },
      update: {
        userId: saved.id,
        businessLocationId: ikeja.id,
        wasteType: "Recycling",
        quantity: "12 bags",
        frequency: "TWICE_WEEKLY",
        preferredDay: "Wednesday",
        preferredTime: "11:30",
        active: true
      },
      create: {
        id: "demo-schedule-ikeja-recycling",
        userId: saved.id,
        businessLocationId: ikeja.id,
        wasteType: "Recycling",
        quantity: "12 bags",
        frequency: "TWICE_WEEKLY",
        preferredDay: "Wednesday",
        preferredTime: "11:30",
        active: true,
        nextRunAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
      }
    });
  }
}

console.log("Demo users seeded. Password for all: Password123");
await prisma.$disconnect();
