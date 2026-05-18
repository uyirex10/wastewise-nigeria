import { Router } from "express";
import {
  complaints,
  businesses,
  businessStats,
  deleteJob,
  drivers,
  jobs,
  revenue,
  stats,
  updateComplaint,
  updateDriver,
  updateJob,
  updateUser,
  users,
  zones
} from "../controllers/adminController.js";
import { createPost, deletePost, listPosts, updatePost } from "../controllers/blogController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));
adminRouter.get("/stats", stats);
adminRouter.get("/users", users);
adminRouter.put("/users/:id", updateUser);
adminRouter.get("/businesses", businesses);
adminRouter.get("/business-stats", businessStats);
adminRouter.get("/jobs", jobs);
adminRouter.put("/jobs/:id", updateJob);
adminRouter.delete("/jobs/:id", deleteJob);
adminRouter.get("/drivers", drivers);
adminRouter.put("/drivers/:id", updateDriver);
adminRouter.get("/zones", zones);
adminRouter.get("/revenue", revenue);
adminRouter.get("/complaints", complaints);
adminRouter.put("/complaints/:id", updateComplaint);
adminRouter.get("/blog", listPosts);
adminRouter.post("/blog", createPost);
adminRouter.put("/blog/:id", updatePost);
adminRouter.delete("/blog/:id", deletePost);
