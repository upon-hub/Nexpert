import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { subscriptionsRouter } from "./routes/subscriptions.js";
import { referralsRouter } from "./routes/referrals.js";
import { couponsRouter } from "./routes/coupons.js";
import { profilesRouter } from "./routes/profiles.js";
import { assessmentsRouter } from "./routes/assessments.js";
import { aiRouter } from "./routes/ai.js";
import { aiConfigRouter } from "./routes/aiConfig.js";
import { visionRouter } from "./routes/vision.js";
import paypalRouter from "./routes/paypal.js";
import gdprRouter from "./routes/gdpr.js";
import { counsellorRouter } from "./routes/counsellor.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { pool } from "./config/database.js";
import { connectRedis } from "./config/redis.js";

dotenv.config();

// Importing secrets validates required env vars at startup; no fallbacks anywhere.
import "./config/secrets.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// Rate limiting — general
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

// Stricter rate limiting for auth endpoints — prevents brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many authentication attempts, please try again later." },
  skipSuccessfulRequests: true,
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);

// Webhook routes need the raw request body for signature verification, so they
// must be mounted before express.json().
app.use("/api/paypal/webhook", express.raw({ type: "application/json" }));
app.use("/api/webhooks/stripe", express.raw({ type: "application/json" }));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Request logging
app.use(requestLogger);

// Health check
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: "unhealthy", error: "Database connection failed" });
  }
});

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/subscriptions", subscriptionsRouter);
app.use("/api/referrals", referralsRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/profiles", profilesRouter);
// Assessment sub-resource: POST/GET /api/profiles/:profileId/assessment[...]
app.use("/api/profiles", assessmentsRouter);
app.use("/api/ai", aiRouter);
app.use("/api/vision", visionRouter);
app.use("/api/admin", aiConfigRouter);
app.use("/api/paypal", paypalRouter);
app.use("/api/gdpr", gdprRouter);
app.use("/api/counsellor", counsellorRouter);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Start server — connect Redis first (rate limiting / sessions depend on it).
async function start() {
  try {
    await connectRedis();
  } catch (err) {
    console.error("Redis connection failed:", err);
  }
  app.listen(PORT, () => {
    console.log(`Nexpert API server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });
}

start();

export default app;

