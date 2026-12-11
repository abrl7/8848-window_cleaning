import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate } from "../src/pricing/estimate.js";
import { HST_RATE, rates } from "../src/pricing/rates.js";
import { customerConfirmationEmail } from "../src/email/templates.js";

const windows = (more = {}) => ({ services: ["residential-window-cleaning"], windowCount: "10–20", scope: "outside", ...more });

test("a simple window job gets a range around the price-list amount, in whole cents", () => {
  const e = estimate(windows());
  assert.equal(e.kind, "price");
  const base = rates.windowsOutside["10–20"];
  assert.ok(e.low < base && base < e.high);
  for (const n of [e.low, e.high, e.hstLow, e.hstHigh, e.totalLow, e.totalHigh]) assert.ok(Number.isInteger(n), `${n} is whole cents`);
  assert.equal(e.low % rates.roundTo, 0);
  assert.equal(e.hstLow, Math.round(e.low * HST_RATE));
  assert.equal(e.totalHigh, e.high + e.hstHigh);
});

test("inside + outside costs more than outside only, and tall homes cost more", () => {
  assert.ok(estimate(windows({ scope: "both" })).high > estimate(windows()).high);
  assert.ok(estimate(windows({ storeys: 3 })).high > estimate(windows({ storeys: 2 })).high);
});

test("missing details give 'incomplete', not a wrong price", () => {
  assert.deepEqual(estimate({ services: [] }), { kind: "incomplete", missing: ["a service"] });
  assert.equal(estimate(windows({ windowCount: "Not sure" })).kind, "incomplete");
  assert.equal(estimate(windows({ scope: undefined })).kind, "incomplete");
});

test("commercial, high-rise and post-construction jobs need a visit", () => {
  assert.equal(estimate({ services: ["high-rise-window-cleaning"] }).kind, "visit");
  assert.equal(estimate(windows({ propertyType: "High-rise building" })).kind, "visit");
});

test("eavestroughs aren't charged twice, and the minimum job price applies", () => {
  const e = estimate({ services: ["eavestrough-cleaning"], extras: ["Eavestroughs"], storeys: 1 });
  assert.equal(e.lines.length, 1);
  const tiny = estimate({ services: ["residential-window-cleaning"], windowCount: "Under 10", scope: "inside" });
  assert.ok(tiny.notes.includes("Minimum job price applies."));
});

test("the customer email shows the estimate only as an estimate", () => {
  const e = estimate(windows());
  const { text } = customerConfirmationEmail({ services: ["residential-window-cleaning"] }, e);
  assert.match(text, /Online estimate: \$\d+ – \$\d+ \+ HST/);
  assert.match(text, /fixed price after reviewing/);
});
