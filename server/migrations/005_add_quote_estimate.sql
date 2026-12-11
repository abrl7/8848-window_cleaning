-- The online estimate the customer saw, worked out by the server when the quote was saved.
-- Stored as a snapshot: if prices change later, old quotes still show what that customer was told.
alter table quote_requests
  add column if not exists estimate_low_cents  int,   -- before HST; null when no price could be given
  add column if not exists estimate_high_cents int,
  add column if not exists estimate_version    text;  -- which price list was used (PRICING_VERSION)
