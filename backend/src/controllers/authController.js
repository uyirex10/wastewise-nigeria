import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { setAuthCookie, signToken } from "../utils/token.js";
import { sendEmailVerification, sendPasswordReset } from "../services/emailService.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
  role: z.enum(["RESIDENT", "BUSINESS", "DRIVER", "ADMIN"]).default("RESIDENT"),
  state: z.string().optional(),
  lga: z.string().optional(),
  address: z.string().optional()
});

export const register = asyncHandler(async (req, res) => {
  const body = registerSchema.parse(req.body);
  const password = await bcrypt.hash(body.password, 12);
  const emailVerifyToken = crypto.randomBytes(32).toString("hex");
  const user = await prisma.user.create({
    data: {
      ...body,
      password,
      emailVerified: false,
      emailVerifyToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  if (body.role === "DRIVER") {
    await prisma.driver.create({ data: { userId: user.id } });
  }

  const email = await sendEmailVerification(user.email, emailVerifyToken);
  res.status(201).json({
    user: sanitizeUser(user),
    message: email.sent ? "Account created. Check your email to verify your account." : "Account created. Email is not configured, so use the development verification link.",
    verificationPreviewUrl: email.previewUrl
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: identifier }, { phone: identifier }] }
  });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  if (!user.emailVerified) {
    return res.status(403).json({ message: "Please verify your email before logging in." });
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  res.json({ user: sanitizeUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("ww_token");
  res.json({ message: "Logged out" });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone", "state", "lga", "address", "profileImageUrl"];
  const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data
  });
  res.json({ user: sanitizeUser(user) });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const resetToken = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpires: new Date(Date.now() + 60 * 60 * 1000)
      }
    });
    const emailResult = await sendPasswordReset(email, resetToken);
    return res.json({
      message: emailResult?.sent ? "If the email exists, a reset link has been sent." : "Email is not configured. Use the development reset link.",
      emailSent: Boolean(emailResult?.sent),
      resetPreviewUrl: emailResult?.previewUrl
    });
  }
  res.json({ message: "If the email exists, a reset link has been sent.", emailSent: false });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.json({ message: "If the account exists, a verification email has been sent.", emailSent: false });
  }
  if (user.emailVerified) {
    return res.json({ message: "This email is already verified.", emailSent: false, alreadyVerified: true });
  }

  const emailVerifyToken = crypto.randomBytes(32).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerifyToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  const emailResult = await sendEmailVerification(user.email, emailVerifyToken);
  res.json({
    message: emailResult?.sent ? "Verification email sent." : "Email delivery failed. Use the development verification link.",
    emailSent: Boolean(emailResult?.sent),
    verificationPreviewUrl: emailResult?.previewUrl
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const token = req.params.token || req.body.token;
  const user = await prisma.user.findFirst({
    where: { emailVerifyToken: token, emailVerifyExpires: { gt: new Date() } }
  });
  if (!user) return res.status(400).json({ message: "Invalid or expired verification link" });

  const verified = await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerifyToken: null, emailVerifyExpires: null }
  });
  const authToken = signToken(verified);
  setAuthCookie(res, authToken);
  res.json({ user: sanitizeUser(verified), message: "Email verified successfully" });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExpires: { gt: new Date() } }
  });
  if (!user) return res.status(400).json({ message: "Invalid or expired reset token" });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await bcrypt.hash(password, 12),
      resetToken: null,
      resetTokenExpires: null
    }
  });
  res.json({ message: "Password reset successful" });
});

function sanitizeUser(user) {
  const { password, resetToken, resetTokenExpires, emailVerifyToken, emailVerifyExpires, ...safeUser } = user;
  return safeUser;
}
