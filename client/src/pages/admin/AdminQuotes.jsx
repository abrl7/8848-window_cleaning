import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { quoteStatuses } from "@site/shared/admin.js";
import { formatRange } from "@site/shared/money.js";
import { services } from "@site/shared/site.js";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime, useAdminApi } from "./api.js";

const serviceName = (slug) => services.find((s) => s.slug === slug)?.name ?? slug;

/** Quote list. Filter and page live in the URL (?status=new&page=2), so Back and refresh keep them. */
export default function AdminQuotes() {
  const api = useAdminApi();
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const page = Number(params.get("page")) || 1;
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams({ page: String(page), ...(status && { status }) });
    api(`/quotes?${query}`)
      .then((d) => !cancelled && (setData(d), setError("")))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [api, status, page]);

  const tabs = [{ value: "", label: "All" }, ...quoteStatuses];
  const goTo = (next) => setParams({ ...(status && { status }), page: String(next) });

  return (
    <>
      <h1 className="heading text-3xl">Quote requests</h1>

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = t.value === status;
          const count = data?.counts[t.value || "all"] ?? 0;
          return (
            <button
              key={t.value}
              onClick={() => setParams(t.value ? { status: t.value } : {})}
              aria-current={active ? "page" : undefined}
              className={`rounded-sm border px-3 py-1.5 text-sm font-semibold ${
                active ? "border-ink bg-ink text-white" : "border-ink/20 bg-white hover:border-ink"
              }`}
            >
              {t.label} <span className={active ? "text-white/70" : "text-slate"}>{count}</span>
            </button>
          );
        })}
      </nav>

      {error && <p className="mt-6 border-l-4 border-red-600 bg-red-50 px-4 py-3 text-red-900">{error}</p>}

      {data && (
        <div className="mt-6 overflow-x-auto border border-ink/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink/5 text-slate">
              <tr>
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Received</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Services</th>
                <th className="px-4 py-3 font-semibold">Estimate</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.quotes.map((q) => (
                <tr key={q.id} className="border-t border-ink/10 hover:bg-glass">
                  <td className="px-4 py-3">
                    <Link to={`/admin/quotes/${q.id}`} className="font-semibold underline">
                      {q.id}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(q.created_at)}</td>
                  <td className="px-4 py-3">{q.name}</td>
                  <td className="px-4 py-3">{q.city}</td>
                  <td className="px-4 py-3">{q.services.map(serviceName).join(", ")}</td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                    {q.estimate_low_cents != null ? formatRange(q.estimate_low_cents, q.estimate_high_cents) : <span className="text-slate">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={q.status} />
                  </td>
                </tr>
              ))}
              {data.quotes.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate">
                    No quote requests here yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {data && data.pageCount > 1 && (
        <div className="mt-4 flex items-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => goTo(page - 1)} className="rounded-sm border border-ink/20 bg-white px-3 py-1.5 disabled:opacity-40">
            ← Newer
          </button>
          <span>
            Page {data.page} of {data.pageCount}
          </span>
          <button disabled={page >= data.pageCount} onClick={() => goTo(page + 1)} className="rounded-sm border border-ink/20 bg-white px-3 py-1.5 disabled:opacity-40">
            Older →
          </button>
        </div>
      )}
    </>
  );
}
