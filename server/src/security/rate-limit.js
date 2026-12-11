import rateLimit from "express-rate-limit";
import { pool } from "../db.js";

/**
 * Rate-limit counters kept in Postgres (table rate_limits, migration 007).
 *
 * express-rate-limit counts in memory by default. That's fine for one long-running
 * server, but on Vercel the app may run as several copies at once, each with its own
 * memory, and a copy can be shut down at any time. A shared table gives every copy
 * the same count.
 */
class PostgresStore {
  localKeys = false; // keys are shared across every copy of the server

  constructor(prefix) {
    this.prefix = prefix;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  key(clientKey) {
    return `${this.prefix}:${clientKey}`;
  }

  async increment(clientKey) {
    // One atomic statement: start a new window if there's none (or it has ended),
    // otherwise add one hit. Two requests at the same moment can't both read "4" and write "5".
    const { rows } = await pool.query(
      `insert into rate_limits (key, hits, reset_at)
       values ($1, 1, now() + $2::integer * interval '1 millisecond')
       on conflict (key) do update set
         hits     = case when rate_limits.reset_at <= now() then 1 else rate_limits.hits + 1 end,
         reset_at = case when rate_limits.reset_at <= now() then excluded.reset_at else rate_limits.reset_at end
       returning hits, reset_at`,
      [this.key(clientKey), this.windowMs],
    );
    // Now and then, tidy up windows that ended long ago (IP addresses are personal data: don't keep them).
    if (Math.random() < 0.02) {
      pool.query("delete from rate_limits where reset_at < now() - interval '1 hour'").catch(() => {});
    }
    return { totalHits: rows[0].hits, resetTime: rows[0].reset_at };
  }

  async decrement(clientKey) {
    await pool.query("update rate_limits set hits = greatest(hits - 1, 0) where key = $1", [this.key(clientKey)]);
  }

  async resetKey(clientKey) {
    await pool.query("delete from rate_limits where key = $1", [this.key(clientKey)]);
  }
}

/**
 * A rate limiter with our defaults. `name` keeps each limiter's counters separate.
 *   limiter({ name: "login", windowMs: 15 * 60 * 1000, limit: 5, message: "…" })
 */
export function limiter({ name, message, ...options }) {
  return rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
    store: new PostgresStore(name),
    ...options,
  });
}
