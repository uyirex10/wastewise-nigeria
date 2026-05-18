import { Router } from "express";
import { createPickup, getPickup, initializePickupPayment, listPickups, pickupSummary, updatePickup } from "../controllers/pickupController.js";
import { requireAuth } from "../middleware/auth.js";

export const pickupRouter = Router();

pickupRouter.use(requireAuth);
pickupRouter.get("/summary", pickupSummary);
pickupRouter.route("/").get(listPickups).post(createPickup);
pickupRouter.route("/:id").get(getPickup).put(updatePickup);
pickupRouter.post("/:id/pay", initializePickupPayment);
