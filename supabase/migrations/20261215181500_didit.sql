create table public.didit_sessions (
 user_id uuid references auth.users(id) on delete cascade,
 environment text check (environment in ('sandbox','live')),
 workflow uuid,
 session_id uuid unique,
 status text not null default 'Starting',
 attempt uuid not null default gen_random_uuid(),
 started_at timestamptz not null default now(),
 primary key (user_id, environment, workflow)
);
alter table public.didit_sessions enable row level security;
revoke all on public.didit_sessions from public, anon, authenticated;
grant select, insert, update on public.didit_sessions to service_role;
