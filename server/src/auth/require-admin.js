import { SESSION_COOKIE, findSessionUser, readCookie } from "./sessions.js";

/**
 * Put this in front of any route that only a signed-in admin may use.
 * If the session cookie is valid, the admin is available as req.admin.
 */
export async function requireAdmin(req, res, next) {
  const admin = await findSessionUser(readCookie(req, SESSION_COOKIE));
  if (!admin) return res.status(401).json({ message: "Please sign in." });
  req.admin = admin;
  next();
}
