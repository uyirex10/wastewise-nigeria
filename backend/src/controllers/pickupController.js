import crypto from "crypto";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { initializePaystackPayment } from "../services/paystackService.js";

const pickupSchema = z.object({
  wasteType: z.string().min(2),
  quantity: z.string().optional(),
  scheduledAt: z.coerce.date(),
  address: z.string().min(5),
  state: z.string().min(2),
  lga: z.string().min(2),
  lat: z.number().optional(),
  lng: z.number().optional(),
  businessLocationId: z.string().optional(),
  notes: z.string().optional()
});

export const listPickups = asyncHandler(async (req, res) => {
  const where = req.user.role === "ADMIN" ? {} : { userId: req.user.id };
  const pickups = await prisma.pickupRequest.findMany({
    where,
    include: { driver: { include: { user: true } }, payments: true },
    orderBy: { scheduledAt: "desc" }
  });
  res.json({ pickups });
});

export const pickupSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const [upcomingCount, completedCount, openComplaints, payments, upcomingPickup, recentPickups] = await Promise.all([
    prisma.pickupRequest.count({
      where: { userId: req.user.id, scheduledAt: { gte: now }, status: { notIn: ["CANCELLED", "COMPLETED"] } }
    }),
    prisma.pickupRequest.count({ where: { userId: req.user.id, status: "COMPLETED" } }),
    prisma.complaint.count({ where: { userId: req.user.id, status: { not: "RESOLVED" } } }),
    prisma.payment.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.pickupRequest.findFirst({
      where: { userId: req.user.id, scheduledAt: { gte: now }, status: { notIn: ["CANCELLED", "COMPLETED"] } },
      include: { driver: { include: { user: true } }, payments: true },
      orderBy: { scheduledAt: "asc" }
    }),
    prisma.pickupRequest.findMany({
      where: { userId: req.user.id },
      include: { payments: true },
      orderBy: { createdAt: "desc" },
      take: 5
    })
  ]);

  const totalPaid = payments
    .filter((payment) => payment.status === "SUCCESS")
    .reduce((sum, payment) => sum + payment.amount, 0);

  res.json({
    summary: {
      upcomingCount,
      completedCount,
      openComplaints,
      totalPaid,
      latestPaymentStatus: payments[0]?.status || "NO_PAYMENT"
    },
    upcomingPickup,
    recentPickups
  });
});

export const createPickup = asyncHandler(async (req, res) => {
  const body = pickupSchema.parse(req.body);
  if (body.businessLocationId) {
    const location = await prisma.businessLocation.findFirst({ where: { id: body.businessLocationId, userId: req.user.id } });
    if (!location) return res.status(404).json({ message: "Business location not found" });
  }
  const pickup = await prisma.pickupRequest.create({
    data: {
      userId: req.user.id,
      wasteType: body.wasteType,
      quantity: body.quantity,
      scheduledAt: body.scheduledAt,
      address: body.address,
      state: body.state,
      lga: body.lga,
      lat: body.lat,
      lng: body.lng,
      businessLocationId: body.businessLocationId,
      notes: body.notes
    }
  });
  res.status(201).json({ pickup });
});

export const getPickup = asyncHandler(async (req, res) => {
  const where = { id: req.params.id };
  const pickup = await prisma.pickupRequest.findFirst({
    where: req.user.role === "ADMIN" ? where : { ...where, userId: req.user.id },
    include: { driver: { include: { user: true } }, payments: true }
  });
  if (!pickup) return res.status(404).json({ message: "Pickup not found" });
  res.json({ pickup });
});

export const updatePickup = asyncHandler(async (req, res) => {
  const pickup = await prisma.pickupRequest.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json({ pickup });
});

export const initializePickupPayment = asyncHandler(async (req, res) => {
  const pickup = await prisma.pickupRequest.findUnique({
    where: { id: req.params.id },
    include: { user: true }
  });
  if (!pickup || pickup.userId !== req.user.id) return res.status(404).json({ message: "Pickup not found" });

  const amount = Number(req.body.amount || 3500);
  const reference = `WW-${crypto.randomUUID()}`;
  const payment = await prisma.payment.create({
    data: { userId: req.user.id, pickupId: pickup.id, amount, reference }
  });

  const hasConfiguredPaystack = process.env.PAYSTACK_SECRET_KEY?.startsWith("sk_") &&
    !process.env.PAYSTACK_SECRET_KEY.includes("replace");

  if (!hasConfiguredPaystack) {
    return res.json({
      payment,
      authorizationUrl: `${process.env.CLIENT_URL}/dashboard/payments?reference=${reference}`,
      demoMode: true,
      message: "Payment recorded in pending mode. Add real Paystack test keys to enable checkout."
    });
  }

  const checkout = await initializePaystackPayment({
    email: pickup.user.email,
    amount,
    reference,
    callbackUrl: `${process.env.CLIENT_URL}/dashboard/payments`,
    metadata: { pickupId: pickup.id, paymentId: payment.id }
  });
  res.json({ payment, authorizationUrl: checkout.authorization_url });
});

export const paystackWebhook = asyncHandler(async (req, res) => {
  const event = req.body;
  if (event.event === "charge.success") {
    const reference = event.data.reference;
    const payment = await prisma.payment.update({
      where: { reference },
      data: { status: "SUCCESS", channel: event.data.channel, paidAt: new Date(event.data.paid_at) }
    });
    if (payment.pickupId) {
      await prisma.pickupRequest.update({ where: { id: payment.pickupId }, data: { status: "PAID" } });
    }
  }
  res.sendStatus(200);
});
