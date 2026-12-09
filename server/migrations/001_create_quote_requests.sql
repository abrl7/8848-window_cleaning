-- "if not exists" so this also works on databases created by the earlier Next.js version.
create table if not exists quote_requests (
  id serial primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new', -- new | contacted | quoted | won | lost

  services text[] not null,
  property_type text not null,
  storeys integer,
  window_count text,
  scope text not null, -- outside | inside | both
  extras text[] not null default '{}',

  address text not null,
  city text not null,
  postal_code text not null,
  preferred_date date,
  preferred_time text,

  name text not null,
  email text not null,
  phone text not null,
  contact_method text not null,
  notes text,
  consent boolean not null
);

create index if not exists quote_requests_created_at_idx on quote_requests (created_at desc);
