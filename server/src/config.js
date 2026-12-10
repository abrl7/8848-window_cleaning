// One place that reads environment variables. Everything else imports `config`
// instead of touching process.env directly, so it's easy to see what the app needs.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "@site/shared/site.js";

const isProd = process.env.NODE_ENV === "production";

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const config = {
  isProd,
  // Where customer photos are saved. Must NOT be a publicly served folder.
  uploadsDir: path.resolve(process.env.UPLOADS_DIR || path.join(serverDir, "uploads")),
  email: {
    // Secret. Lives only in server/.env (or the host's settings). Never sent to the browser, never logged.
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    // Must be an address on a domain you've verified with Resend.
    from: process.env.EMAIL_FROM ?? `${site.name} <onboarding@resend.dev>`,
    // Where new-quote alerts go.
    businessTo: process.env.BUSINESS_EMAIL ?? site.email,
  },
};

if (isProd && !config.email.resendApiKey) {
  console.warn("RESEND_API_KEY is not set: emails will only be printed to the log, not sent.");
}
