// One place that reads environment variables. Everything else imports `config`
// instead of touching process.env directly, so it's easy to see what the app needs.
import { site } from "@site/shared/site.js";

// Vercel sets VERCEL=1 on its servers. Treat that as production too, so secure
// cookies and proxy settings can never be forgotten there.
const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

export const config = {
  isProd,
  email: {
    // Secret. Lives only in server/.env (or the host's settings). Never sent to the browser, never logged.
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    // Must be an address on a domain you've verified with Resend.
    from: process.env.EMAIL_FROM ?? `${site.name} <onboarding@resend.dev>`,
    // Where new-quote alerts go.
    businessTo: process.env.BUSINESS_EMAIL ?? site.email,
  },
};

// Warn loudly at start-up about settings that would quietly break things in production.
if (isProd) {
  if (!config.email.resendApiKey) console.warn("RESEND_API_KEY is not set: emails will only be printed to the log, not sent.");
  if (!process.env.EMAIL_FROM) console.warn("EMAIL_FROM is not set: Resend's test sender only delivers to your own Resend account.");
  if (!process.env.BUSINESS_EMAIL) console.warn(`BUSINESS_EMAIL is not set: quote alerts go to ${site.email}.`);
}
