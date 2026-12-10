import { createHash, randomBytes } from "node:crypto";
import { pool } from "../db.js";

export const SESSION_COOKIE = "admin_session";
export const SESSION_HOURS = 12;

const sha256 = (value) => createHash("sha256").update(value).digest("hex");

/**
 * Start a session after a successful login.
 * The token (256 random bits) goes to the browser; only its hash goes in the database.
 */
export async function createSession(userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  await pool.query("insert into admin_sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [
    sha256(token),
    userId,
    expiresAt,
  ]);
  // Tidy up this user's old, expired sessions while we're here.
  await pool.query("delete from admin_sessions where user_id = $1 and expires_at < now()", [userId]);
  return { token, expiresAt };
}

/** The admin a token belongs to, or null if the token is unknown or expired. */
export async function findSessionUser(token) {
  if (!token) return null;
  const { rows } = await pool.query(
    `select u.id, u.email
       from admin_sessions s
       join admin_users u on u.id = s.user_id
      where s.token_hash = $1 and s.expires_at > now()`,
    [sha256(token)],
  );
  return rows[0] ?? null;
}

export async function deleteSession(token) {
  if (token) await pool.query("delete from admin_sessions where token_hash = $1", [sha256(token)]);
}

/** Read one cookie from the request. (Express doesn't parse cookies on its own.) */
export function readCookie(req, name) {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) {
      try {
        return decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}
