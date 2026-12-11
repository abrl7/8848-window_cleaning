// The price list. It lives ONLY on the server: the browser asks the server for an
// estimate and never sends a price back. All amounts are whole cents.
//
// TODO(owner): every number below is a placeholder. Replace with real prices before launch,
// and change PRICING_VERSION whenever you do (each saved quote records the version it used).

export const PRICING_VERSION = "2026-12-draft";

export const HST_RATE = 0.13; // Ontario HST

export const rates = {
  // Residential windows, OUTSIDE only, by the window-count choice on the form.
  windowsOutside: {
    "Under 10": 12_000,
    "10–20": 18_000,
    "20–35": 26_000,
    "35+": 34_000,
  },
  // Inside costs 70% of outside; "both" is outside + inside.
  scopeFactor: { outside: 1, inside: 0.7, both: 1.7 },
  // Taller homes need longer ladders and more time.
  tallHomeFactor: 1.25, // 3 storeys or more
  tallHomeFrom: 3,

  // Eavestrough cleaning by storeys.
  eavestrough: { 1: 15_000, 2: 20_000, 3: 26_000 }, // 3 = "3 or more"
  eavestroughDefaultStoreys: 2,

  pressureWashing: 25_000, // starting price

  extras: {
    Screens: 4_000,
    "Tracks and sills": 5_000,
    Eavestroughs: 15_000,
    Skylights: 3_000,
    "Solar panels": 9_000,
  },

  minimumJob: 12_000,
  // We show a range, not one number: the exact price depends on things a form can't capture.
  rangeSpread: 0.15, // ±15%
  roundTo: 500, // round range ends to the nearest $5
};

// These jobs vary too much to price from a form: we always look at them first.
export const visitOnlyServices = new Set([
  "commercial-window-cleaning",
  "high-rise-window-cleaning",
  "post-construction-cleaning",
]);
export const visitOnlyProperties = new Set(["High-rise building"]);
