import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPayments = asyncHandler(async (req, res) => {
  const payments = await prisma.payment.findMany({
    where: { userId: req.user.id },
    include: { pickup: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ payments });
});

export const sandboxCompletePayment = asyncHandler(async (req, res) => {
  const payment = await prisma.payment.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: { pickup: true }
  });
  if (!payment) return res.status(404).json({ message: "Payment not found" });

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: "SUCCESS",
      channel: "sandbox",
      paidAt: new Date()
    },
    include: { pickup: true }
  });

  if (payment.pickupId) {
    await prisma.pickupRequest.update({
      where: { id: payment.pickupId },
      data: { status: "PAID" }
    });
  }

  res.json({ payment: updated, message: "Sandbox payment completed" });
});
