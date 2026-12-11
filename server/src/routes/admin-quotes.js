import { Router } from "express";
import { photoIdParam, quoteIdParam, quoteListQuery, quoteStatusUpdate } from "@site/shared/admin.js";
import { pool } from "../db.js";
import { photoPath } from "../uploads/storage.js";
import { requireAdmin } from "../auth/require-admin.js";

export const adminQuotesRouter = Router();

// Deny by default: every route below needs a signed-in admin.
// A new route added to this file later is protected automatically.
adminQuotesRouter.use(requireAdmin);

export const PAGE_SIZE = 20;

// Columns the list needs. The detail view gets everything.
const listColumns =
  "id, created_at, status, name, city, services, property_type, preferred_date, estimate_low_cents, estimate_high_cents";

// GET /api/admin/quotes?status=new&page=1
adminQuotesRouter.get("/", async (req, res) => {
  const parsed = quoteListQuery.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid filter." });
  const { status, page } = parsed.data;

  // One query for the rows of this page...
  // `$1::text is null or status = $1` means "filter by status only if one was given".
  const { rows } = await pool.query(
    `select ${listColumns}
       from quote_requests
      where ($1::text is null or status = $1)
      order by created_at desc, id desc
      limit $2 offset $3`,
    [status ?? null, PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );

  // ...and one for how many quotes are in each status (for the filter tabs and page count).
  const counts = await pool.query("select status, count(*)::int as count from quote_requests group by status");
  const byStatus = Object.fromEntries(counts.rows.map((r) => [r.status, r.count]));
  const all = counts.rows.reduce((sum, r) => sum + r.count, 0);
  const total = status ? (byStatus[status] ?? 0) : all;

  res.json({
    quotes: rows,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total,
    counts: { all, ...byStatus },
  });
});

// GET /api/admin/quotes/:id
adminQuotesRouter.get("/:id", async (req, res) => {
  const id = quoteIdParam.safeParse(req.params.id);
  if (!id.success) return res.status(404).json({ message: "Quote not found." });

  const { rows } = await pool.query("select * from quote_requests where id = $1", [id.data]);
  if (!rows[0]) return res.status(404).json({ message: "Quote not found." });
  const photos = await pool.query(
    "select id, width, height from quote_photos where quote_id = $1 order by created_at, id",
    [id.data],
  );
  res.json({ quote: rows[0], photos: photos.rows });
});

// PATCH /api/admin/quotes/:id   body: { "status": "contacted" }
adminQuotesRouter.patch("/:id", async (req, res) => {
  const id = quoteIdParam.safeParse(req.params.id);
  if (!id.success) return res.status(404).json({ message: "Quote not found." });

  const body = quoteStatusUpdate.safeParse(req.body ?? {});
  if (!body.success) return res.status(400).json({ message: body.error.issues[0].message });

  // Only the status can change. We never copy the whole request body into the
  // database, so an admin (or attacker) can't sneak in changes to other columns.
  const { rows } = await pool.query(
    "update quote_requests set status = $1, updated_at = now() where id = $2 returning *",
    [body.data.status, id.data],
  );
  if (!rows[0]) return res.status(404).json({ message: "Quote not found." });
  res.json({ quote: rows[0] });
});

// GET /api/admin/quotes/:id/photos/:photoId
// Customer photos are private (they show people's homes), so they're served only through
// this admin-only route, never from a public folder.
adminQuotesRouter.get("/:id/photos/:photoId", async (req, res) => {
  const id = quoteIdParam.safeParse(req.params.id);
  const photoId = photoIdParam.safeParse(req.params.photoId);
  if (!id.success || !photoId.success) return res.status(404).json({ message: "Photo not found." });

  // The photo must belong to THIS quote. The file path is built from the id in the
  // database row, never from raw text in the URL.
  const { rows } = await pool.query("select id from quote_photos where id = $1 and quote_id = $2", [
    photoId.data,
    id.data,
  ]);
  if (!rows[0]) return res.status(404).json({ message: "Photo not found." });

  res.sendFile(photoPath(rows[0].id), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: "Photo not found." });
  });
});
