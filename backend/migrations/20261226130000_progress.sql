create table public.progress (
  owner_id text primary key default auth.uid(),
  attempts jsonb not null check (
    jsonb_typeof(attempts) = 'array' and jsonb_array_length(attempts) between 1 and 500
    and octet_length(attempts::text) <= 65536
  ),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from public, anon;
grant select, insert, update, delete on public.progress to authenticated;
create policy own_progress on public.progress for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
