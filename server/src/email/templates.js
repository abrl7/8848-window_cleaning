import { formatRange } from "@site/shared/money.js";
import { services, site } from "@site/shared/site.js";

/**
 * Make text safe to put inside HTML. Without this, a customer who types
 * <a href="evil">click</a> into the notes would put a real link into our email.
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const serviceName = (slug) => services.find((s) => s.slug === slug)?.name ?? slug;
const scopeLabel = { outside: "Outside only", inside: "Inside only", both: "Inside and outside" };

/** Alert to the business: every detail, so the owner can quote without opening anything else. */
/** One line describing the online estimate. Built only from our own numbers and labels. */
export function estimateSummary(est) {
  if (!est) return "None";
  if (est.kind === "price") return `${formatRange(est.low, est.high)} + HST (online estimate)`;
  if (est.kind === "visit") return "No online price: needs a look first";
  return "No online price: not enough details";
}

export function quoteAlertEmail(q, id, { photoCount = 0, estimate = null } = {}) {
  const rows = [
    ["Services", q.services.map(serviceName).join(", ")],
    ["Inside/outside", scopeLabel[q.scope]],
    ["Extras", q.extras.length ? q.extras.join(", ") : "None"],
    ["Property", [q.propertyType, q.storeys && `${q.storeys} storeys`, q.windowCount && `${q.windowCount} windows`].filter(Boolean).join(", ")],
    ["Address", `${q.address}, ${q.city} ${q.postalCode}`],
    ["Preferred", [q.preferredDate, q.preferredTime].filter(Boolean).join(", ") || "No preference"],
    ["Name", q.name],
    ["Phone", q.phone],
    ["Email", q.email],
    ["Contact by", q.contactMethod],
    ["Notes", q.notes || "None"],
    ["Estimate shown", estimateSummary(estimate)],
    // Photos are private, so they stay behind the admin login instead of going out by email.
    ["Photos", photoCount ? `${photoCount} attached. View them in the admin dashboard.` : "None"],
  ];

  const text = [`New quote request #${id}`, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");

  const html = `
    <h2 style="font-family:sans-serif">New quote request #${id}</h2>
    <table style="font-family:sans-serif;border-collapse:collapse">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:4px 12px 4px 0;color:#4b6672;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
        )
        .join("")}
    </table>`;

  return {
    // The customer's name is their own input; send.js strips line breaks from subjects.
    subject: `New quote #${id}: ${q.city}, ${q.services.map(serviceName).join(" + ")}`,
    text,
    html,
  };
}

/**
 * Confirmation to the customer. Deliberately contains NO text the visitor typed
 * (no name, no notes): anyone can enter any email address on a public form, so
 * echoing their text would let spammers use us to send their message to strangers.
 * Services and dates come from fixed lists we control.
 */
export function customerConfirmationEmail(q, est = null) {
  const list = q.services.map(serviceName).join(", ");
  // Our own numbers, so it's safe to include. Always labelled as an estimate.
  const estLine = est?.kind === "price" ? `Online estimate: ${formatRange(est.low, est.high)} + HST. We'll confirm a fixed price after reviewing your details.` : null;
  const text = [
    "Hi,",
    "",
    `Thanks for your quote request with ${site.name}. We've received it and will reply with a fixed price. ${site.responsePromise}.`,
    "",
    `Services: ${list}`,
    q.preferredDate ? `Preferred date: ${q.preferredDate}` : null,
    estLine,
    "",
    `Questions in the meantime? Call ${site.phone}.`,
    "",
    "If you didn't request this, you can ignore this email.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = `
    <div style="font-family:sans-serif;line-height:1.5;max-width:560px">
      <p>Hi,</p>
      <p>Thanks for your quote request with ${escapeHtml(site.name)}. We've received it and will reply with a fixed price. ${escapeHtml(site.responsePromise)}.</p>
      <p><strong>Services:</strong> ${escapeHtml(list)}${q.preferredDate ? `<br><strong>Preferred date:</strong> ${escapeHtml(q.preferredDate)}` : ""}</p>
      ${estLine ? `<p>${escapeHtml(estLine)}</p>` : ""}
      <p>Questions in the meantime? Call ${escapeHtml(site.phone)}.</p>
      <p style="color:#4b6672;font-size:13px">If you didn't request this, you can ignore this email.</p>
    </div>`;

  return { subject: `We got your quote request: ${site.name}`, text, html };
}
