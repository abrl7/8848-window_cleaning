import { useCallback, useEffect, useRef, useState } from "react";
import { formDataToObject } from "@site/shared/quote.js";

/**
 * Asks the server for a price estimate while the visitor fills in the form.
 * - Debounce: waits until they pause (350 ms) instead of calling the API on every click.
 * - Abort: if a newer request starts, the older one is cancelled, so a slow old answer
 *   can never overwrite a newer one.
 */
export function useEstimate() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);
  const inFlight = useRef(null);

  const request = useCallback((form) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const d = formDataToObject(new FormData(form));
      // Send only the job details. The price comes back from the server; we never send one.
      const input = {
        services: d.services,
        extras: d.extras,
        propertyType: d.propertyType,
        storeys: d.storeys,
        windowCount: d.windowCount,
        scope: d.scope,
      };

      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;
      setLoading(true);
      try {
        const res = await fetch("/api/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        setResult(res.ok ? await res.json() : null);
      } catch (err) {
        if (err.name !== "AbortError") setResult(null);
      } finally {
        if (inFlight.current === controller) setLoading(false);
      }
    }, 350);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      inFlight.current?.abort();
    },
    [],
  );

  return { result, loading, request };
}
