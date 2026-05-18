import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const driverJobs = asyncHandler(async (req, res) => {
  const driver = await prisma.driver.findUnique({ where: { userId: req.user.id } });
  if (!driver) return res.status(404).json({ message: "Driver profile not found" });

  const jobs = await prisma.pickupRequest.findMany({
    where: { driverId: driver.id },
    include: { user: true },
    orderBy: { scheduledAt: "asc" }
  });
  res.json({ jobs });
});

export const updateDriverLocation = asyncHandler(async (req, res) => {
  const driver = await prisma.driver.findUnique({ where: { userId: req.user.id } });
  if (!driver) return res.status(404).json({ message: "Driver profile not found" });

  const updated = await prisma.driver.update({
    where: { id: driver.id },
    data: { lat: req.body.lat, lng: req.body.lng }
  });

  req.app.get("io").emit("driver-location", {
    driverId: updated.id,
    lat: updated.lat,
    lng: updated.lng,
    timestamp: new Date().toISOString()
  });
  res.json({ driver: updated });
});

export const updateDriverJob = asyncHandler(async (req, res) => {
  const driver = await prisma.driver.findUnique({ where: { userId: req.user.id } });
  if (!driver) return res.status(404).json({ message: "Driver profile not found" });

  const updated = await prisma.pickupRequest.updateMany({
    where: { id: req.params.id, driverId: driver.id },
    data: { status: req.body.status }
  });
  if (!updated.count) return res.status(404).json({ message: "Assigned job not found" });

  const job = await prisma.pickupRequest.findUnique({ where: { id: req.params.id } });
  res.json({ job });
});
