import { Router } from "express";
import rateLimit from "express-rate-limit";
import { estimateInputSchema } from "@site/shared/quote.js";
import { estimate } from "../pricing/estimate.js";

export const estimateRouter = Router();

// The form asks for a new estimate as the visitor changes answers, so allow plenty,
// but still cap it so nobody can hammer the server.
const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many requests. Please wait a minute." },
});

// POST /api/estimate  body: { services, propertyType, storeys, windowCount, scope, extras }
// Nothing is saved: it's a calculation. (POST because the input is a JSON object.)
estimateRouter.post("/", limiter, (req, res) => {
  const parsed = estimateInputSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ message: "Invalid details." });
  res.json(estimate(parsed.data));
});
