import { cx, ui } from "../ui";

export default function FaqList({ items, withSchema = false }) {
  return (
    <>
      <div className="space-y-3">
        {items.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-ink/10 bg-white px-6 py-1 open:shadow-sm">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-semibold">
              {f.q}
              <span
                className="mt-0.5 text-xl leading-none text-gold-deep transition-transform group-open:rotate-45"
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <p className={cx(ui.text.muted, "max-w-prose pb-5 leading-relaxed")}>{f.a}</p>
          </details>
        ))}
      </div>
      {withSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: items.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      )}
    </>
  );
}
