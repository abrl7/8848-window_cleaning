import pg from "pg";

// Return DATE columns as 'YYYY-MM-DD' strings instead of JS Dates, so they
// don't shift a day depending on the server's time zone.
pg.types.setTypeParser(1082, (value) => value);

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.");
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

pool.on("error", (err) => {
  console.error("Unexpected Postgres pool error", err);
});
