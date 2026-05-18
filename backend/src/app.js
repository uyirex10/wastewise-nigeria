import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { adminRouter } from "./routes/adminRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { blogRouter } from "./routes/blogRoutes.js";
import { businessRouter } from "./routes/businessRoutes.js";
import { complaintRouter } from "./routes/complaintRoutes.js";
import { driverRouter } from "./routes/driverRoutes.js";
import { paymentRouter } from "./routes/paymentRoutes.js";
import { pickupRouter } from "./routes/pickupRoutes.js";
import { paystackWebhook } from "./controllers/pickupController.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
  app.use(morgan("dev"));
  app.use(cookieParser());
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200 }));

  app.post("/api/webhooks/paystack", express.json({ type: "*/*" }), paystackWebhook);
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "WasteWise Nigeria API" }));
  app.use("/api/auth", authRouter);
  app.use("/api/pickups", pickupRouter);
  app.use("/api/payments", paymentRouter);
  app.use("/api/complaints", complaintRouter);
  app.use("/api/driver", driverRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/blog", blogRouter);
  app.use("/api/business", businessRouter);

  app.use((err, _req, res, _next) => {
    let status = err.status || 500;
    let message = err.name === "ZodError" ? err.errors : err.message || "Server error";

    if (err.code === "P2002") {
      status = 409;
      message = "An account with this email or phone already exists.";
    }

    if (err.name === "PrismaClientInitializationError") {
      status = 503;
      message = "Database connection failed. Check DATABASE_URL and make sure PostgreSQL is running.";
    }

    if (err.code === "P2021" || err.code === "P2022") {
      status = 503;
      message = "Database tables are not ready. Run Prisma migration before using the app.";
    }

    res.status(status).json({ message });
  });

  return app;
}
