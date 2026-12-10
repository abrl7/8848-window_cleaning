import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { quoteStatuses } from "@site/shared/admin.js";
import { scopes } from "@site/shared/quote.js";
import { services } from "@site/shared/site.js";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime, useAdminApi } from "./api.js";

const serviceName = (slug) => services.find((s) => s.slug === slug)?.name ?? slug;
const scopeLabel = (v) => scopes.find((s) => s.value === v)?.label ?? v;

export default function AdminQuoteDetail() {
  const { id } = useParams();
  const api = useAdminApi();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api(`/quotes/${encodeURIComponent(id)}`)
      .then((d) => !cancelled && setQuote(d.quote))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [api, id]);

  async function changeStatus(status) {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const d = await api(`/quotes/${quote.id}`, { method: "PATCH", body: { status } });
      setQuote(d.quote);
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const back = (
    <Link to="/admin" className="text-sm font-semibold underline">
      ← All quotes
    </Link>
  );

  if (!quote) {
    return (
      <>
        {back}
        <p className="mt-6 text-slate">{error || "Loading…"}</p>
      </>
    );
  }

  // React escapes everything we render here, so text the customer typed can't inject HTML.
  const rows = [
    ["Services", quote.services.map(serviceName).join(", ")],
    ["Inside/outside", scopeLabel(quote.scope)],
    ["Extras", quote.extras.length ? quote.extras.join(", ") : "None"],
    ["Property", [quote.property_type, quote.storeys && `${quote.storeys} storeys`, quote.window_count && `${quote.window_count} windows`].filter(Boolean).join(", ")],
    ["Address", `${quote.address}, ${quote.city} ${quote.postal_code}`],
    ["Preferred", [quote.preferred_date, quote.preferred_time].filter(Boolean).join(", ") || "No preference"],
    ["Contact by", quote.contact_method],
    ["Notes", quote.notes || "None"],
  ];

  return (
    <>
      {back}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="heading text-3xl">Quote #{quote.id}</h1>
        <StatusBadge status={quote.status} />
      </div>
      <p className="mt-1 text-sm text-slate">Received {formatDateTime(quote.created_at)}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="border border-ink/10 bg-white p-6">
          <h2 className="font-semibold">Job details</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-slate">{k}</dt>
                <dd className="whitespace-pre-wrap break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="space-y-6">
          <section className="border border-ink/10 bg-white p-6">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-3 text-lg">{quote.name}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href={`tel:${quote.phone.replace(/[^\d+]/g, "")}`} className="underline">
                  📞 {quote.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${encodeURIComponent(quote.email)}`} className="break-all underline">
                  ✉️ {quote.email}
                </a>
              </li>
            </ul>
          </section>

          <section className="border border-ink/10 bg-white p-6">
            <label className="block">
              <span className="font-semibold">Status</span>
              <select
                value={quote.status}
                disabled={saving}
                onChange={(e) => changeStatus(e.target.value)}
                className="mt-2 block w-full rounded-sm border border-ink/25 bg-white px-3 py-2.5 focus:border-ink focus:outline-none"
              >
                {quoteStatuses.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-2 min-h-5 text-sm" role="status">
              {saving ? "Saving…" : saved ? `Saved (${formatDateTime(quote.updated_at)})` : ""}
            </p>
            {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          </section>
        </div>
      </div>
    </>
  );
}
