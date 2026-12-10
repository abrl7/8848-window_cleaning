import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgres://unused"; // db.js needs it set; these tests never query
const { hashPassword, verifyPassword } = await import("../src/auth/password.js");
const { readCookie } = await import("../src/auth/sessions.js");

test("a hashed password verifies, and the hash doesn't contain the password", async () => {
  const hash = await hashPassword("correct horse battery");
  assert.ok(hash.startsWith("scrypt$"));
  assert.ok(!hash.includes("correct horse battery"));
  assert.equal(await verifyPassword("correct horse battery", hash), true);
});

test("a wrong password does not verify", async () => {
  const hash = await hashPassword("correct horse battery");
  assert.equal(await verifyPassword("correct horse batterY", hash), false);
});

test("the same password hashes differently each time (random salt)", async () => {
  assert.notEqual(await hashPassword("same password"), await hashPassword("same password"));
});

test("a broken or missing stored hash is rejected, not crashed on", async () => {
  assert.equal(await verifyPassword("x", ""), false);
  assert.equal(await verifyPassword("x", undefined), false);
  assert.equal(await verifyPassword("x", "md5$abc"), false);
});

test("readCookie finds the right cookie and ignores the rest", () => {
  const req = { headers: { cookie: "theme=dark; admin_session=abc123; other=x=y" } };
  assert.equal(readCookie(req, "admin_session"), "abc123");
  assert.equal(readCookie(req, "other"), "x=y");
  assert.equal(readCookie(req, "missing"), null);
  assert.equal(readCookie({ headers: {} }, "admin_session"), null);
});
