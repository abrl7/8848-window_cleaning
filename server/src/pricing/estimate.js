import { services } from "@site/shared/site.js";
import { HST_RATE, PRICING_VERSION, rates, visitOnlyProperties, visitOnlyServices } from "./rates.js";

const serviceName = (slug) => services.find((s) => s.slug === slug)?.name ?? slug;
const roundTo = (cents, step) => Math.round(cents / step) * step;

/**
 * Work out a price range for a job. A "pure function": same input → same output,
 * no database, no network. That makes it easy to test and safe to call from anywhere.
 *
 * Returns one of:
 *   { kind: "price", lines, low, high, hstLow, hstHigh, totalLow, totalHigh, notes, version }
 *   { kind: "visit", reasons }        – we need to see the job first
 *   { kind: "incomplete", missing }   – the form doesn't have enough yet
 */
export function estimate(input) {
  const { services: chosen = [], propertyType, storeys, windowCount, scope, extras = [] } = input;

  if (chosen.length === 0) return { kind: "incomplete", missing: ["a service"] };

  const reasons = [
    ...chosen.filter((s) => visitOnlyServices.has(s)).map(serviceName),
    ...(visitOnlyProperties.has(propertyType) ? [propertyType] : []),
  ];
  if (reasons.length) return { kind: "visit", reasons };

  const lines = [];
  const notes = [];
  const missing = [];

  if (chosen.includes("residential-window-cleaning")) {
    if (!scope) missing.push("inside, outside or both");
    if (!windowCount || windowCount === "Not sure") missing.push("the number of windows");
    if (scope && rates.windowsOutside[windowCount]) {
      let cents = rates.windowsOutside[windowCount] * rates.scopeFactor[scope];
      if (storeys >= rates.tallHomeFrom) {
        cents *= rates.tallHomeFactor;
        notes.push(`Includes extra for ${storeys} storeys.`);
      }
      lines.push({ label: `Window cleaning (${windowCount} windows, ${scope === "both" ? "inside and outside" : `${scope} only`})`, cents: Math.round(cents) });
    }
  }

  if (chosen.includes("eavestrough-cleaning")) {
    const s = Math.min(storeys ?? rates.eavestroughDefaultStoreys, 3);
    if (!storeys) notes.push(`Eavestrough price assumes a ${rates.eavestroughDefaultStoreys}-storey home.`);
    lines.push({ label: "Eavestrough cleaning", cents: rates.eavestrough[s] });
  }

  if (chosen.includes("pressure-washing")) {
    lines.push({ label: "Pressure washing (starting price)", cents: rates.pressureWashing });
  }

  for (const extra of extras) {
    // Don't charge eavestroughs twice if it's also picked as a service.
    if (extra === "Eavestroughs" && chosen.includes("eavestrough-cleaning")) continue;
    lines.push({ label: extra, cents: rates.extras[extra] });
  }

  if (missing.length) return { kind: "incomplete", missing };

  let subtotal = lines.reduce((sum, l) => sum + l.cents, 0);
  if (subtotal < rates.minimumJob) {
    notes.push("Minimum job price applies.");
    subtotal = rates.minimumJob;
  }

  const low = roundTo(subtotal * (1 - rates.rangeSpread), rates.roundTo);
  const high = roundTo(subtotal * (1 + rates.rangeSpread), rates.roundTo);
  const hstLow = Math.round(low * HST_RATE);
  const hstHigh = Math.round(high * HST_RATE);

  return {
    kind: "price",
    lines,
    low,
    high,
    hstLow,
    hstHigh,
    totalLow: low + hstLow,
    totalHigh: high + hstHigh,
    notes,
    version: PRICING_VERSION,
  };
}
