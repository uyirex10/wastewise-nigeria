import { Router } from "express";
import {
  businessSummary,
  createLocation,
  createSchedule,
  deleteLocation,
  deleteSchedule,
  listLocations,
  listSchedules,
  updateLocation,
  updateSchedule
} from "../controllers/businessController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const businessRouter = Router();

businessRouter.use(requireAuth, requireRole("BUSINESS", "ADMIN"));
businessRouter.get("/summary", businessSummary);
businessRouter.route("/locations").get(listLocations).post(createLocation);
businessRouter.route("/locations/:id").put(updateLocation).delete(deleteLocation);
businessRouter.route("/schedules").get(listSchedules).post(createSchedule);
businessRouter.route("/schedules/:id").put(updateSchedule).delete(deleteSchedule);
