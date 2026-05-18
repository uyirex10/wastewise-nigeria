import { Router } from "express";
import { createComplaint, listComplaints } from "../controllers/complaintController.js";
import { requireAuth } from "../middleware/auth.js";

export const complaintRouter = Router();

complaintRouter.use(requireAuth);
complaintRouter.route("/").get(listComplaints).post(createComplaint);
