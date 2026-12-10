import { quoteStatuses } from "@site/shared/admin.js";

const colors = {
  new: "bg-safety text-ink",
  contacted: "bg-sky text-ink",
  quoted: "bg-sky-deep text-white",
  won: "bg-green-700 text-white",
  lost: "bg-slate/20 text-slate",
};

const statusLabel = (value) => quoteStatuses.find((s) => s.value === value)?.label ?? value;

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${colors[status] ?? ""}`}>
      {statusLabel(status)}
    </span>
  );
}
