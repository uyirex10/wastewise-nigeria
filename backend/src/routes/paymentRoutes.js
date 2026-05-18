import { Router } from "express";
import { listPayments, sandboxCompletePayment } from "../controllers/paymentController.js";
import { requireAuth } from "../middleware/auth.js";

export const paymentRouter = Router();

paymentRouter.use(requireAuth);
paymentRouter.get("/", listPayments);
paymentRouter.post("/:id/sandbox-complete", sandboxCompletePayment);
