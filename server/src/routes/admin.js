import { Router } from "express";
import rateLimit from "express-rate-limit";
import { loginSchema } from "@site/shared/admin.js";
import { config } from "../config.js";
import { pool } from "../db.js";
import { hashPassword, verifyPassword } from "../auth/password.js";
import { requireAdmin } from "../auth/require-admin.js";
import { SESSION_COOKIE, createSession, deleteSession, readCookie } from "../auth/sessions.js";
import { adminQuotesRouter } from "./admin-quotes.js";

export const adminRouter = Router();

const cookieOptions = {
  httpOnly: true, // JavaScript in the page can't read it, so an XSS bug can't steal it
  secure: config.isProd, // only sent over HTTPS in production
  sameSite: "strict", // never sent on requests started by other websites (blocks CSRF)
  path: "/api/admin", // only sent to admin endpoints
};

adminRouter.use((req, res, next) => {
  // Admin data must never be cached by the browser or a proxy.
  res.set("Cache-Control", "no-store");
  // Extra CSRF guard: a form on another site can't send a JSON body without the
  // browser asking us for permission first (which we never give).
  if (req.method !== "GET" && !req.is("application/json")) {
    return res.status(415).json({ message: "Send JSON." });
  }
  next();
});

// Slow down password guessing: 5 failed attempts per 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many sign-in attempts. Try again in 15 minutes." },
});

// Compared against when the email doesn't exist, so a wrong email takes as long as a
// wrong password. Otherwise response time would reveal which emails have accounts.
const dummyHash = hashPassword("not-a-real-password");

adminRouter.post("/login", loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ message: "Enter your email and password." });

  const email = parsed.data.email.trim().toLowerCase();
  const { rows } = await pool.query("select id, email, password_hash from admin_users where email = $1", [email]);
  const user = rows[0];
  const ok = await verifyPassword(parsed.data.password, user?.password_hash ?? (await dummyHash));

  if (!user || !ok) {
    // Same message either way: don't tell attackers which part was wrong.
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  const { token, expiresAt } = await createSession(user.id);
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, expires: expiresAt });
  res.json({ email: user.email });
});

adminRouter.post("/logout", async (req, res) => {
  await deleteSession(readCookie(req, SESSION_COOKIE));
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  res.json({ ok: true });
});

adminRouter.get("/me", requireAdmin, (req, res) => {
  res.json({ email: req.admin.email });
});

// Quote management for the dashboard (all routes require a signed-in admin).
adminRouter.use("/quotes", adminQuotesRouter);
