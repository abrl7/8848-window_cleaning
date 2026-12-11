import { randomUUID } from "node:crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { fieldErrors, quoteSchema } from "@site/shared/quote.js";
import { site } from "@site/shared/site.js";
import { pool } from "../db.js";
import { notifyNewQuote } from "../email/notify.js";
import { estimate } from "../pricing/estimate.js";
import { receivePhotos } from "../uploads/receive.js";
import { PhotoError, processPhoto } from "../uploads/process.js";
import { deletePhoto, savePhoto } from "../uploads/storage.js";

export const quotesRouter = Router();

// Public form, so limit how often one IP can submit.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: `Too many requests. Please wait a few minutes, or call us at ${site.phone}.` },
});

// The form is sent as multipart/form-data: a "data" field holding the answers as JSON,
// plus up to 5 "photos" files. (Plain JSON without photos still works too.)
// The rate limiter runs first, so a blocked client can't even make us read their upload.
quotesRouter.post("/", limiter, receivePhotos, async (req, res) => {
  let body = req.body ?? {};
  if (req.is("multipart/form-data")) {
    try {
      body = JSON.parse(body.data ?? "{}");
    } catch {
      return res.status(400).json({ message: "Invalid request body." });
    }
  }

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

  // The server works out the estimate itself, from the job details. Even if the browser
  // sent a price, quoteSchema has already dropped it: prices never come from the client.
  const est = estimate(q);
  const priced = est.kind === "price";

  // Check and clean every photo before saving anything. One at a time keeps memory use low.
  const photos = [];
  try {
    for (const file of req.files ?? []) {
      photos.push({ id: randomUUID(), ...(await processPhoto(file.buffer)) });
    }
  } catch (err) {
    if (err instanceof PhotoError) {
      return res.status(400).json({ message: err.message, errors: { photos: err.message } });
    }
    throw err;
  }

  const client = await pool.connect();
  try {
    // Files first, then the database rows in one transaction: either the quote and all
    // its photos are saved, or nothing is (and the files are removed again below).
    for (const photo of photos) await savePhoto(photo.id, photo.data);

    await client.query("begin");
    const { rows } = await client.query(
      `insert into quote_requests
        (services, property_type, storeys, window_count, scope, extras,
         address, city, postal_code, preferred_date, preferred_time,
         name, email, phone, contact_method, notes, consent,
         estimate_low_cents, estimate_high_cents, estimate_version)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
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
        priced ? est.low : null,
        priced ? est.high : null,
        priced ? est.version : null,
      ],
    );
    const id = rows[0].id;
    for (const photo of photos) {
      await client.query(
        "insert into quote_photos (id, quote_id, width, height, size_bytes) values ($1, $2, $3, $4, $5)",
        [photo.id, id, photo.width, photo.height, photo.size],
      );
    }
    await client.query("commit");

    // Not awaited on purpose: the customer gets their answer right away while the
    // emails go out in the background. notifyNewQuote never throws.
    notifyNewQuote(q, id, { photoCount: photos.length, estimate: est });
    return res.status(201).json({ ok: true, id });
  } catch (err) {
    await client.query("rollback").catch(() => {});
    await Promise.all(photos.map((p) => deletePhoto(p.id)));
    console.error("Failed to save quote request", err);
    return res
      .status(500)
      .json({ message: `We couldn't send your request. Please try again, or call us at ${site.phone}.` });
  } finally {
    client.release();
  }
});
