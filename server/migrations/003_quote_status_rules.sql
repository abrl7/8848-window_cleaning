-- Let the database itself refuse unknown statuses (a second safety net behind the API's validation).
alter table quote_requests
  add constraint quote_requests_status_check
  check (status in ('new', 'contacted', 'quoted', 'won', 'lost'));

-- When the status was last changed.
alter table quote_requests add column if not exists updated_at timestamptz not null default now();

-- The dashboard filters by status and sorts newest first, so index exactly that.
create index if not exists quote_requests_status_created_at_idx on quote_requests (status, created_at desc);
