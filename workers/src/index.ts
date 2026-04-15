/**
 * Nexpert API Worker – Phase 4
 * Routes: /health, /api/universities, /api/auth, /api/users; stubs for rest.
 */
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Bindings } from "./types.js";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { stubRouter } from "./routes/stub.js";
import { requireAuth } from "./middleware/requireAuth.js";

const app = new Hono<{ Bindings: Bindings }>();

app.use(
  "*",
  cors({
    origin: [
      "http://localhost:3000",
      "https://nexpert.pages.dev",
      "https://www.nexpert.co.nz",
      "https://nexpert.co.nz",
    ],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Health
app.get("/health", (c) => {
  return c.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    worker: "nexpert-api",
    environment: c.env?.ENVIRONMENT ?? "development",
  });
});

// Universities (PoC static list)
const UNIVERSITIES_POC = [
  { id: "uoa", name: "University of Auckland", country: "NZ", location: "Auckland", qsRank: "#65", color: "blue", logoInitials: "UoA", strengths: ["Engineering", "Medicine", "Law", "Business", "Arts"] },
  { id: "otago", name: "University of Otago", country: "NZ", location: "Dunedin", qsRank: "#206", color: "blue", logoInitials: "Otago", strengths: ["Health Sciences", "Humanities", "Sciences", "Business"] },
  { id: "melbourne", name: "University of Melbourne", country: "AU", location: "Melbourne", qsRank: "#13", color: "blue", logoInitials: "UoM", strengths: ["Law", "Medicine", "Engineering", "Arts", "Business"] },
];
app.get("/api/universities", (c) => c.json(UNIVERSITIES_POC));

// Auth (register, login)
app.route("/api/auth", authRouter);

// Users (requires auth)
app.use("/api/users/*", requireAuth);
app.route("/api/users", usersRouter);

// Stubs – return 501 and X-Legacy-API (to be ported in Phase 4 follow-up)
app.route("/api/subscriptions", stubRouter("subscriptions"));
app.route("/api/referrals", stubRouter("referrals"));
app.route("/api/coupons", stubRouter("coupons"));
app.route("/api/profiles", stubRouter("profiles"));
app.route("/api/ai", stubRouter("ai"));
app.route("/api/paypal", stubRouter("paypal"));
app.route("/api/gdpr", stubRouter("gdpr"));

app.notFound((c) => c.json({ error: "Not found" }, 404));

export default app;
