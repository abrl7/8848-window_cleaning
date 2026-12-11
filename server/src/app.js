import express from "express";
import helmet from "helmet";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { pool } from "./db.js";
import { config } from "./config.js";
import { quotesRouter } from "./routes/quotes.js";
import { adminRouter } from "./routes/admin.js";
import { estimateRouter } from "./routes/estimate.js";

export function createApp() {
  const app = express();
  const { isProd } = config;

  app.disable("x-powered-by");
  if (isProd) app.set("trust proxy", 1); // so rate limiting sees the real client IP behind a host's proxy
  app.use(
    helmet({
      contentSecurityPolicy: {
        // blob: lets the quote form preview the photos a visitor picked, before they're sent.
        directives: { "img-src": ["'self'", "data:", "blob:"] },
      },
    }),
  );
  app.use(express.json({ limit: "20kb" }));

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.query("select 1");
      res.json({ ok: true, database: "connected" });
    } catch {
      res.status(503).json({ ok: false, database: "unreachable" });
    }
  });

  app.use("/api/quotes", quotesRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/estimate", estimateRouter);

  app.use("/api", (_req, res) => res.status(404).json({ message: "Not found" }));

  // In production, serve the built React app and let React Router handle page URLs.
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");
  if (isProd && existsSync(dist)) {
    app.use(express.static(dist, { index: false, maxAge: "1h" }));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
  }

  // Malformed JSON and other errors: never leak stack traces to the browser.
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request body." });
    if (err.type === "entity.too.large") return res.status(413).json({ message: "Request is too large." });
    console.error(err);
    res.status(500).json({ message: "Something went wrong on our side." });
  });

  return app;
}
