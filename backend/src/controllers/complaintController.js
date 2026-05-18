import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listComplaints = asyncHandler(async (req, res) => {
  const complaints = await prisma.complaint.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" }
  });
  res.json({ complaints });
});

export const createComplaint = asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.create({
    data: {
      userId: req.user.id,
      subject: req.body.subject,
      message: req.body.message
    }
  });
  res.status(201).json({ complaint });
});
