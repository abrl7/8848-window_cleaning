import pg from "pg";

// Return DATE columns as 'YYYY-MM-DD' strings instead of JS Dates, so they
// don't shift a day depending on the server's time zone.
pg.types.setTypeParser(1082, (value) => value);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.");
}

// On Vercel many short-lived copies of the app may run at once, so each keeps only a few
// connections and closes idle ones quickly. Neon's "pooled" connection string adds a
// connection pooler in front of the database to handle the rest.
const onVercel = Boolean(process.env.VERCEL);
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: onVercel ? 3 : 10,
  idleTimeoutMillis: onVercel ? 5_000 : 30_000,
});

pool.on("error", (err) => {
  console.error("Unexpected Postgres pool error", err);
});
