import { config } from "../config.js";
import { sendEmail } from "./send.js";
import { customerConfirmationEmail, quoteAlertEmail } from "./templates.js";

/**
 * Send both emails for a new quote. Never throws: the quote is already saved,
 * so an email problem must not turn into an error for the customer.
 */
export async function notifyNewQuote(quote, id, { photoCount = 0, estimate = null } = {}) {
  const results = await Promise.allSettled([
    // Reply-To is the customer, so the owner can just hit "Reply".
    sendEmail({ to: config.email.businessTo, replyTo: quote.email, ...quoteAlertEmail(quote, id, { photoCount, estimate }) }),
    // The "from" address (e.g. quotes@yourdomain) has no inbox, so customer replies go to the business email.
    sendEmail({ to: quote.email, replyTo: config.email.businessTo, ...customerConfirmationEmail(quote, estimate) }),
  ]);

  const labels = ["business alert", "customer confirmation"];
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      // Log the quote id and the error, not the customer's details.
      console.error(`Quote #${id}: ${labels[i]} email failed: ${r.reason?.message ?? r.reason}`);
    }
  });
}
