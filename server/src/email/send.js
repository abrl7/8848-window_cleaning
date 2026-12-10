import { config } from "../config.js";

/**
 * Send one email.
 * - With RESEND_API_KEY set: sends through Resend's HTTP API.
 * - Without it (development): prints the email in the terminal, so no account is needed.
 * Throws if Resend rejects the email; callers decide what a failure means.
 */
export async function sendEmail({ to, subject, text, html, replyTo }) {
  // Line breaks in a subject can be used to inject extra email headers. Never allow them.
  const safeSubject = String(subject).replace(/[\r\n]+/g, " ").trim();

  if (!config.email.resendApiKey) {
    console.log(
      [
        "",
        "┌─ EMAIL (not sent: no RESEND_API_KEY) ───────────────",
        `│ To:      ${to}`,
        replyTo ? `│ Reply-To: ${replyTo}` : null,
        `│ Subject: ${safeSubject}`,
        "├──────────────────────────────────────────────────────",
        ...text.split("\n").map((line) => `│ ${line}`),
        "└──────────────────────────────────────────────────────",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    );
    return { id: "dev-console" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.email.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.email.from,
      to: [to],
      subject: safeSubject,
      text,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    // Don't let a slow email provider hang our server.
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
  }
  return res.json();
}
