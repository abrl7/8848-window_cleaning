import { formatCents, formatRange } from "@site/shared/money.js";
import { cx, ui } from "../ui";

/** Shows the server's estimate. Everything here is display only; the server decides the numbers. */
export default function EstimatePanel({ result, loading }) {
  return (
    <section
      aria-live="polite"
      aria-busy={loading}
      className={cx(
        "rounded-2xl border border-gold/40 bg-white px-6 py-6 shadow-sm transition-opacity sm:px-8",
        loading && "opacity-60",
      )}
    >
      <h2 className={ui.text.eyebrow}>Your instant estimate</h2>
      <Body result={result} />
    </section>
  );
}

function Body({ result }) {
  if (!result || result.kind === "incomplete") {
    const missing = result?.missing ?? ["a service"];
    return <p className="mt-2">Add {missing.join(" and ")} above and we&apos;ll show you a price range right here.</p>;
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
      <p className="mt-2 font-serif text-4xl font-medium">
        {formatRange(result.low, result.high)} <span className={cx(ui.text.muted, "font-sans text-base font-semibold")}>+ HST</span>
      </p>
      <p className={ui.text.small}>With HST: {formatRange(result.totalLow, result.totalHigh)}</p>
      <ul className="mt-4 space-y-1.5 text-sm">
        {result.lines.map((line) => (
          <li key={line.label} className="flex justify-between gap-4 border-b border-ink/10 pb-1.5">
            <span>{line.label}</span>
            <span className="tabular-nums">about {formatCents(line.cents)}</span>
          </li>
        ))}
      </ul>
      {result.notes.map((n) => (
        <p key={n} className={cx(ui.text.small, "mt-2")}>
          {n}
        </p>
      ))}
      <p className="mt-4 text-sm">
        This is an estimate. Once we&apos;ve seen your details (and photos, if you add them), we&apos;ll confirm one fixed price.
      </p>
    </>
  );
}
