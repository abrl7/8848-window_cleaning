import { quoteStatuses } from "@site/shared/admin.js";
import { cx, ui } from "../../ui";


const statusLabel = (value) => quoteStatuses.find((s) => s.value === value)?.label ?? value;

export default function StatusBadge({ status }) {
  return (
    <span className={cx(ui.badge.base, ui.badge[status])}>
      {statusLabel(status)}
    </span>
  );
}
