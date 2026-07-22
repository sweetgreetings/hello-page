create table if not exists public."user" (
  id uuid primary key default gen_random_uuid(),
  login_id text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);
