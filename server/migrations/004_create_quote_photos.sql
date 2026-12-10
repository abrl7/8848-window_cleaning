-- Photos attached to a quote request. The image files live on disk (see server/src/uploads/);
-- the database keeps track of which file belongs to which quote.
create table if not exists quote_photos (
  id          uuid primary key,             -- random, also used as the file name: <id>.jpg
  quote_id    int not null references quote_requests(id) on delete cascade,
  width       int not null,
  height      int not null,
  size_bytes  int not null,
  created_at  timestamptz not null default now()
);

create index if not exists quote_photos_quote_id_idx on quote_photos (quote_id);
