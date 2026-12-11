import { pool } from "../db.js";

/**
 * Where photo bytes live: a bytea column in Postgres (see migration 006).
 *
 * Why the database and not files? On Vercel each request may run on a fresh server
 * whose disk is thrown away afterwards. The database is the one place that lasts,
 * it's private, and it's included in every backup. When photos outgrow the free
 * database, move them to object storage (Cloudflare R2 / S3) by changing only this file.
 */

/** Save one processed photo. `db` is the transaction's client, so the photo and its quote are saved together or not at all. */
export async function insertPhoto(db, quoteId, photo) {
  await db.query(
    "insert into quote_photos (id, quote_id, width, height, size_bytes, data) values ($1, $2, $3, $4, $5, $6)",
    [photo.id, quoteId, photo.width, photo.height, photo.size, photo.data],
  );
}

/** The photo's bytes, only if it belongs to this quote. Returns null if not found. */
export async function readPhoto(quoteId, photoId) {
  const { rows } = await pool.query("select data from quote_photos where id = $1 and quote_id = $2", [photoId, quoteId]);
  return rows[0]?.data ?? null;
}
