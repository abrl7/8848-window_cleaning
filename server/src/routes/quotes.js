import { Router } from "express";
import rateLimit from "express-rate-limit";
import { fieldErrors, quoteSchema } from "@site/shared/quote.js";
import { site } from "@site/shared/site.js";
import { pool } from "../db.js";
import { notifyNewQuote } from "../email/notify.js";

export const quotesRouter = Router();

// Public form, so limit how often one IP can submit.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: `Too many requests. Please wait a few minutes, or call us at ${site.phone}.` },
});

quotesRouter.post("/", limiter, async (req, res) => {
  const body = req.body ?? {};

  // Honeypot: real people never fill this hidden field. Pretend it worked.
  if (body.company_website) {
    return res.status(201).json({ ok: true });
  }

  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Some details need fixing. They're marked below.",
      errors: fieldErrors(parsed.error),
    });
  }

  const q = parsed.data;
  try {
    const { rows } = await pool.query(
      `insert into quote_requests
        (services, property_type, storeys, window_count, scope, extras,
         address, city, postal_code, preferred_date, preferred_time,
         name, email, phone, contact_method, notes, consent)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       returning id`,
      [
        q.services,
        q.propertyType,
        q.storeys ?? null,
        q.windowCount ?? null,
        q.scope,
        q.extras,
        q.address,
        q.city,
        q.postalCode,
        q.preferredDate ?? null,
        q.preferredTime ?? null,
        q.name,
        q.email,
        q.phone,
        q.contactMethod,
        q.notes ?? null,
        q.consent,
      ],
    );
    const id = rows[0].id;
    // Not awaited on purpose: the customer gets their answer right away while the
    // emails go out in the background. notifyNewQuote never throws.
    notifyNewQuote(q, id);
    return res.status(201).json({ ok: true, id });
  } catch (err) {
    console.error("Failed to save quote request", err);
    return res
      .status(500)
      .json({ message: `We couldn't send your request. Please try again, or call us at ${site.phone}.` });
  }
});
