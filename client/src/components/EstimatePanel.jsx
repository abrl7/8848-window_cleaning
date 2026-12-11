import { formatCents, formatRange } from "@site/shared/money.js";

/** Shows the server's estimate. Everything here is display only; the server decides the numbers. */
export default function EstimatePanel({ result, loading }) {
  return (
    <section
      aria-live="polite"
      aria-busy={loading}
      className={`border-l-[6px] border-safety bg-glass px-6 py-5 transition-opacity ${loading ? "opacity-60" : ""}`}
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate">Instant estimate</h2>
      <Body result={result} />
    </section>
  );
}

function Body({ result }) {
  if (!result || result.kind === "incomplete") {
    const missing = result?.missing ?? ["a service"];
    return <p className="mt-2">Add {missing.join(" and ")} above to see a price range.</p>;
  }

  if (result.kind === "visit") {
    return (
      <p className="mt-2">
        {result.reasons.join(" and ")} {result.reasons.length > 1 ? "need" : "needs"} a quick look before we can price it.
        Send your request and we&apos;ll reply with a fixed price.
      </p>
    );
  }

  return (
    <>
      <p className="heading mt-2 text-3xl">
        {formatRange(result.low, result.high)} <span className="text-base font-semibold text-slate">+ HST</span>
      </p>
      <p className="text-sm text-slate">
        With HST: {formatRange(result.totalLow, result.totalHigh)}
      </p>
      <ul className="mt-3 space-y-1 text-sm">
        {result.lines.map((line) => (
          <li key={line.label} className="flex justify-between gap-4 border-b border-ink/10 pb-1">
            <span>{line.label}</span>
            <span className="tabular-nums">about {formatCents(line.cents)}</span>
          </li>
        ))}
      </ul>
      {result.notes.map((n) => (
        <p key={n} className="mt-2 text-sm text-slate">
          {n}
        </p>
      ))}
      <p className="mt-3 text-sm">
        This is an estimate. We confirm one fixed price after reviewing your details (and photos, if you add them).
      </p>
    </>
  );
}
