-- Admin accounts. Passwords are never stored, only a salted scrypt hash.
create table if not exists admin_users (
  id            serial primary key,
  email         text not null unique,          -- always saved in lowercase
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- Logged-in sessions. The browser holds a random token in a cookie;
-- we store only its SHA-256 hash, so a leaked database can't be used to log in.
create table if not exists admin_sessions (
  token_hash  text primary key,
  user_id     int not null references admin_users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists admin_sessions_user_id_idx on admin_sessions (user_id);
