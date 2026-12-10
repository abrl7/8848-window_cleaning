import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

// scrypt is deliberately slow and memory-hungry, so guessing passwords from a
// stolen hash is expensive. N is the cost: higher = slower for attackers (and us).
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEY_LENGTH = 64;

/**
 * Turn a password into a string safe to store:  scrypt$N$r$p$salt$hash
 * A fresh random salt per password means two people with the same password
 * get different hashes, and precomputed "rainbow tables" are useless.
 */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH, PARAMS);
  return ["scrypt", PARAMS.N, PARAMS.r, PARAMS.p, salt.toString("base64"), hash.toString("base64")].join("$");
}

/** Check a password against a stored hash. Returns true or false, never throws on bad input. */
export async function verifyPassword(password, stored) {
  const [algorithm, N, r, p, salt, hash] = String(stored ?? "").split("$");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
    maxmem: PARAMS.maxmem,
  });
  // Compares every byte, so response time doesn't reveal how many bytes matched.
  return timingSafeEqual(actual, expected);
}
