import { Router } from "express";
import { forgotPassword, login, logout, me, register, resendVerification, resetPassword, updateProfile, verifyEmail } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/resend-verification", resendVerification);
authRouter.post("/reset-password", resetPassword);
authRouter.get("/verify-email/:token", verifyEmail);
authRouter.post("/verify-email", verifyEmail);
authRouter.get("/me", requireAuth, me);
authRouter.put("/profile", requireAuth, updateProfile);
authRouter.post("/logout", requireAuth, logout);
