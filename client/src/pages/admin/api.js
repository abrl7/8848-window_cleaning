import { useCallback } from "react";
import { useNavigate } from "react-router";

/**
 * Call the admin API. If the session has expired (401), go to the login page.
 * Usage: const api = useAdminApi();  const data = await api("/quotes?page=2");
 */
export function useAdminApi() {
  const navigate = useNavigate();
  return useCallback(
    async (path, { method = "GET", body } = {}) => {
      const res = await fetch(`/api/admin${path}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.status === 401) {
        navigate("/admin/login", { replace: true });
        throw new Error("Signed out");
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Something went wrong.");
      return data;
    },
    [navigate],
  );
}

// Always show Toronto time: the business runs in Ontario, wherever the laptop is.
export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Toronto" });
