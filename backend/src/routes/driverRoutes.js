import { Router } from "express";
import { driverJobs, updateDriverJob, updateDriverLocation } from "../controllers/driverController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const driverRouter = Router();

driverRouter.use(requireAuth, requireRole("DRIVER", "ADMIN"));
driverRouter.get("/jobs", driverJobs);
driverRouter.put("/jobs/:id", updateDriverJob);
driverRouter.post("/location", updateDriverLocation);
