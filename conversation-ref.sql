create table if not exists public.conversation (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  documents jsonb not null default '[]'::jsonb,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
