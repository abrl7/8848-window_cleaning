-- Vercel's servers keep no files between requests, so customer photos move into Postgres.
-- bytea = raw bytes. Each photo is a re-encoded JPEG of a few hundred KB.
-- Nullable only because rows created before this migration kept their photo on disk.
alter table quote_photos add column data bytea;
