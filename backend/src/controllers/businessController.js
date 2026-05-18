import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const locationSchema = z.object({
  name: z.string().min(2),
  contactPerson: z.string().optional(),
  contactPhone: z.string().optional(),
  address: z.string().min(5),
  state: z.string().min(2),
  lga: z.string().min(2),
  lat: z.number().optional(),
  lng: z.number().optional(),
  notes: z.string().optional()
});

const scheduleSchema = z.object({
  businessLocationId: z.string().min(1),
  wasteType: z.string().min(2),
  quantity: z.string().min(2),
  frequency: z.enum(["DAILY", "WEEKLY", "TWICE_WEEKLY", "MONTHLY"]),
  preferredDay: z.string().optional(),
  preferredTime: z.string().min(4),
  active: z.boolean().optional()
});

const ensureBusiness = (req, res) => {
  if (!["BUSINESS", "ADMIN"].includes(req.user.role)) {
    res.status(403).json({ message: "Business access required" });
    return false;
  }
  return true;
};

export const businessSummary = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;

  const [locations, schedules, pickups, payments] = await Promise.all([
    prisma.businessLocation.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } }),
    prisma.recurringSchedule.findMany({
      where: { userId: req.user.id },
      include: { businessLocation: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.pickupRequest.findMany({
      where: { userId: req.user.id },
      include: { businessLocation: true, driver: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
      take: 8
    }),
    prisma.payment.findMany({ where: { userId: req.user.id, status: "SUCCESS" } })
  ]);

  res.json({
    summary: {
      locations: locations.length,
      activeSchedules: schedules.filter((schedule) => schedule.active).length,
      openPickups: pickups.filter((pickup) => !["COMPLETED", "CANCELLED"].includes(pickup.status)).length,
      totalPaid: payments.reduce((sum, payment) => sum + payment.amount, 0)
    },
    locations,
    schedules,
    recentPickups: pickups
  });
});

export const listLocations = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const locations = await prisma.businessLocation.findMany({
    where: { userId: req.user.id },
    include: { recurringSchedules: true, pickups: { orderBy: { createdAt: "desc" }, take: 3 } },
    orderBy: { createdAt: "desc" }
  });
  res.json({ locations });
});

export const createLocation = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const body = locationSchema.parse(req.body);
  const location = await prisma.businessLocation.create({ data: { ...body, userId: req.user.id } });
  res.status(201).json({ location });
});

export const updateLocation = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const body = locationSchema.partial().parse(req.body);
  const location = await prisma.businessLocation.update({
    where: { id: req.params.id, userId: req.user.id },
    data: body
  });
  res.json({ location });
});

export const deleteLocation = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  await prisma.recurringSchedule.deleteMany({ where: { businessLocationId: req.params.id, userId: req.user.id } });
  await prisma.businessLocation.delete({ where: { id: req.params.id, userId: req.user.id } });
  res.sendStatus(204);
});

export const listSchedules = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const schedules = await prisma.recurringSchedule.findMany({
    where: { userId: req.user.id },
    include: { businessLocation: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ schedules });
});

export const createSchedule = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const body = scheduleSchema.parse(req.body);
  const location = await prisma.businessLocation.findFirst({ where: { id: body.businessLocationId, userId: req.user.id } });
  if (!location) return res.status(404).json({ message: "Business location not found" });

  const schedule = await prisma.recurringSchedule.create({
    data: { ...body, userId: req.user.id, nextRunAt: nextRunDate(body.frequency, body.preferredDay, body.preferredTime) },
    include: { businessLocation: true }
  });
  res.status(201).json({ schedule });
});

export const updateSchedule = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  const body = scheduleSchema.partial().parse(req.body);
  const schedule = await prisma.recurringSchedule.update({
    where: { id: req.params.id, userId: req.user.id },
    data: body,
    include: { businessLocation: true }
  });
  res.json({ schedule });
});

export const deleteSchedule = asyncHandler(async (req, res) => {
  if (!ensureBusiness(req, res)) return;
  await prisma.recurringSchedule.delete({ where: { id: req.params.id, userId: req.user.id } });
  res.sendStatus(204);
});

function nextRunDate(frequency, preferredDay, preferredTime) {
  const now = new Date();
  const [hour = 9, minute = 0] = preferredTime.split(":").map(Number);
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  if (frequency === "WEEKLY" || frequency === "TWICE_WEEKLY") {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const target = days.indexOf(preferredDay || "Monday");
    if (target >= 0) {
      const diff = (target - next.getDay() + 7) % 7;
      next.setDate(next.getDate() + diff);
      if (next <= now) next.setDate(next.getDate() + 7);
    }
  }

  if (frequency === "MONTHLY") {
    next.setDate(Math.min(28, Math.max(1, Number.parseInt(preferredDay, 10) || 1)));
    if (next <= now) next.setMonth(next.getMonth() + 1);
  }

  return next;
}
