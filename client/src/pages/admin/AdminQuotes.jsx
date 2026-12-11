import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { quoteStatuses } from "@site/shared/admin.js";
import { formatRange } from "@site/shared/money.js";
import { services } from "@site/shared/site.js";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime, useAdminApi } from "./api.js";
import { Button, cx, ui } from "../../ui";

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
      <h1 className={ui.text.h2}>Quote requests</h1>

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = t.value === status;
          const count = data?.counts[t.value || "all"] ?? 0;
          return (
            <button
              key={t.value}
              onClick={() => setParams(t.value ? { status: t.value } : {})}
              aria-current={active ? "page" : undefined}
              className={ui.pill(active)}
            >
              {t.label} <span className={active ? "text-cream/70" : "text-muted"}>{count}</span>
            </button>
          );
        })}
      </nav>

      {error && <p className={cx(ui.feedback.error, "mt-6")}>{error}</p>}

      {data && (
        <div className={cx(ui.table.wrap, "mt-6")}>
          <table className={ui.table.table}>
            <thead className={ui.table.head}>
              <tr>
                <th className={ui.table.th}>#</th>
                <th className={ui.table.th}>Received</th>
                <th className={ui.table.th}>Name</th>
                <th className={ui.table.th}>City</th>
                <th className={ui.table.th}>Services</th>
                <th className={ui.table.th}>Estimate</th>
                <th className={ui.table.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.quotes.map((q) => (
                <tr key={q.id} className={ui.table.row}>
                  <td className={ui.table.td}>
                    <Link to={`/admin/quotes/${q.id}`} className={ui.link.inline}>
                      {q.id}
                    </Link>
                  </td>
                  <td className={cx(ui.table.td, "whitespace-nowrap")}>{formatDateTime(q.created_at)}</td>
                  <td className={ui.table.td}>{q.name}</td>
                  <td className={ui.table.td}>{q.city}</td>
                  <td className={ui.table.td}>{q.services.map(serviceName).join(", ")}</td>
                  <td className={cx(ui.table.td, "whitespace-nowrap tabular-nums")}>
                    {q.estimate_low_cents != null ? formatRange(q.estimate_low_cents, q.estimate_high_cents) : <span className="text-muted">—</span>}
                  </td>
                  <td className={ui.table.td}>
                    <StatusBadge status={q.status} />
                  </td>
                </tr>
              ))}
              {data.quotes.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted">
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
          <Button disabled={page <= 1} onClick={() => goTo(page - 1)} variant="secondary" size="sm">
            ← Newer
          </Button>
          <span>
            Page {data.page} of {data.pageCount}
          </span>
          <Button disabled={page >= data.pageCount} onClick={() => goTo(page + 1)} variant="secondary" size="sm">
            Older →
          </Button>
        </div>
      )}
    </>
  );
}
