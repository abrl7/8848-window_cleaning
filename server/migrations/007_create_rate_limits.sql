-- Rate-limit counters shared by every copy of the server.
-- On Vercel, several copies of the app can run at once, each with its own memory,
-- so counting in memory would let an attacker spread guesses across copies.
create table rate_limits (
  key text primary key,          -- "<limiter name>:<client IP>"
  hits integer not null,
  reset_at timestamptz not null  -- when this window ends and the count starts again
);
create index rate_limits_reset_at_idx on rate_limits (reset_at);
