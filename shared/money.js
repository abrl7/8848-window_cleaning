// Money is always handled as whole cents (12345 = $123.45). Decimals like 0.1 + 0.2
// aren't exact in JavaScript, and rounding errors in prices are never okay.
const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });

/** 12500 → "$125" */
export const formatCents = (cents) => cad.format(cents / 100);

/** A price range like "$150 – $200". */
export const formatRange = (low, high) => (low === high ? formatCents(low) : `${formatCents(low)} – ${formatCents(high)}`);
