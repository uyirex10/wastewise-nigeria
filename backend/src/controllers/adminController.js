import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const defaultZones = [
  {
    name: "Lagos Island Operations",
    state: "Lagos",
    lgas: ["Eti-Osa", "Lekki", "Victoria Island"],
    polygon: [[6.4281, 3.4219], [6.4698, 3.5208], [6.4132, 3.6114], [6.3741, 3.4528]]
  },
  {
    name: "Lagos Mainland Operations",
    state: "Lagos",
    lgas: ["Ikeja", "Yaba", "Surulere"],
    polygon: [[6.6018, 3.2865], [6.6429, 3.3882], [6.5061, 3.4182], [6.4789, 3.3217]]
  },
  {
    name: "Abuja Municipal Operations",
    state: "Abuja",
    lgas: ["Municipal", "Bwari", "Kuje"],
    polygon: [[9.1163, 7.3765], [9.1284, 7.5591], [8.9615, 7.5797], [8.9294, 7.4026]]
  }
];

export const stats = asyncHandler(async (_req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [revenue, pickupsToday, activeDrivers, openComplaints, totalUsers, pendingJobs, recentJobs] = await Promise.all([
    prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
    prisma.pickupRequest.count({ where: { scheduledAt: { gte: start } } }),
    prisma.driver.count({ where: { available: true } }),
    prisma.complaint.count({ where: { status: "OPEN" } }),
    prisma.user.count(),
    prisma.pickupRequest.count({ where: { status: { in: ["PENDING", "PAID"] } } }),
    prisma.pickupRequest.findMany({
      include: { user: true, driver: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
      take: 5
    })
  ]);
  res.json({
    revenue: revenue._sum.amount || 0,
    pickupsToday,
    activeDrivers,
    openComplaints,
    totalUsers,
    pendingJobs,
    recentJobs
  });
});

export const users = asyncHandler(async (req, res) => {
  const role = req.query.role;
  const search = req.query.search;
  const users = await prisma.user.findMany({
    where: {
      ...(role ? { role } : {}),
      ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] } : {})
    },
    orderBy: { createdAt: "desc" }
  });
  res.json({ users: users.map(({ password, ...user }) => user) });
});

export const businesses = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { role: "BUSINESS" },
    include: {
      businessLocations: { include: { recurringSchedules: true, pickups: true } },
      recurringSchedules: { include: { businessLocation: true } },
      pickups: { orderBy: { createdAt: "desc" }, take: 5 },
      payments: { where: { status: "SUCCESS" } }
    },
    orderBy: { createdAt: "desc" }
  });

  const businesses = users.map(({ password, payments, businessLocations, recurringSchedules, pickups, ...user }) => ({
    ...user,
    locations: businessLocations,
    schedules: recurringSchedules,
    recentPickups: pickups,
    totalPaid: payments.reduce((sum, payment) => sum + payment.amount, 0),
    activeSchedules: recurringSchedules.filter((schedule) => schedule.active).length
  }));

  res.json({ businesses });
});

export const businessStats = asyncHandler(async (_req, res) => {
  const [businessAccounts, locations, activeSchedules, businessRevenue] = await Promise.all([
    prisma.user.count({ where: { role: "BUSINESS" } }),
    prisma.businessLocation.count(),
    prisma.recurringSchedule.count({ where: { active: true } }),
    prisma.payment.aggregate({ where: { status: "SUCCESS", user: { role: "BUSINESS" } }, _sum: { amount: true } })
  ]);

  res.json({
    businessAccounts,
    locations,
    activeSchedules,
    businessRevenue: businessRevenue._sum.amount || 0
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone", "role", "state", "lga", "address", "emailVerified"];
  const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const user = await prisma.user.update({ where: { id: req.params.id }, data });

  if (data.role === "DRIVER") {
    await prisma.driver.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id }
    });
  }

  const { password, ...safeUser } = user;
  res.json({ user: safeUser });
});

export const jobs = asyncHandler(async (_req, res) => {
  const jobs = await prisma.pickupRequest.findMany({
    include: { user: true, driver: { include: { user: true } } },
    orderBy: { createdAt: "desc" }
  });
  const drivers = await prisma.driver.findMany({ include: { user: true }, where: { available: true } });
  res.json({ jobs, drivers });
});

export const updateJob = asyncHandler(async (req, res) => {
  const data = {};
  if (req.body.status) data.status = req.body.status;
  if (Object.prototype.hasOwnProperty.call(req.body, "driverId")) {
    data.driverId = req.body.driverId || null;
    if (req.body.driverId && !data.status) data.status = "ASSIGNED";
  }

  const job = await prisma.pickupRequest.update({
    where: { id: req.params.id },
    data,
    include: { user: true, driver: { include: { user: true } } }
  });
  res.json({ job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  await prisma.payment.deleteMany({ where: { pickupId: req.params.id } });
  await prisma.pickupRequest.delete({ where: { id: req.params.id } });
  res.sendStatus(204);
});

export const revenue = asyncHandler(async (_req, res) => {
  const payments = await prisma.payment.findMany({ where: { status: "SUCCESS" }, orderBy: { paidAt: "asc" } });
  const monthly = payments.reduce((acc, payment) => {
    const key = (payment.paidAt || payment.createdAt).toISOString().slice(0, 7);
    acc[key] = (acc[key] || 0) + payment.amount;
    return acc;
  }, {});
  res.json({ revenue: Object.entries(monthly).map(([month, amount]) => ({ month, amount })) });
});

export const drivers = asyncHandler(async (_req, res) => {
  const drivers = await prisma.driver.findMany({
    include: { user: true, pickups: { where: { status: { in: ["ASSIGNED", "EN_ROUTE"] } } } },
    orderBy: { createdAt: "desc" }
  });
  res.json({ drivers });
});

export const updateDriver = asyncHandler(async (req, res) => {
  const allowed = ["available", "vehicle", "plateNumber"];
  const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const driver = await prisma.driver.update({ where: { id: req.params.id }, data, include: { user: true } });
  res.json({ driver });
});

export const complaints = asyncHandler(async (_req, res) => {
  const complaints = await prisma.complaint.findMany({ include: { user: true }, orderBy: { createdAt: "desc" } });
  res.json({ complaints });
});

export const updateComplaint = asyncHandler(async (req, res) => {
  const data = {};
  if (req.body.status) data.status = req.body.status;
  if (Object.prototype.hasOwnProperty.call(req.body, "adminReply")) data.adminReply = req.body.adminReply;
  const complaint = await prisma.complaint.update({ where: { id: req.params.id }, data, include: { user: true } });
  res.json({ complaint });
});

export const zones = asyncHandler(async (_req, res) => {
  const count = await prisma.zone.count();
  if (!count) {
    await prisma.zone.createMany({
      data: defaultZones.map((zone) => ({
        name: zone.name,
        state: zone.state,
        lgas: zone.lgas,
        polygon: zone.polygon
      }))
    });
  }

  const zones = await prisma.zone.findMany({ orderBy: { name: "asc" } });
  res.json({ zones });
});
