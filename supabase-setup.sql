-- SOLX Rekrutierung: gemeinsame Kandidatenliste
-- 1. Ersetze unten  HIER-DEIN-CLAN-SCHLUESSEL  durch ein eigenes Passwort
--    (z. B. 20 zufällige Zeichen). Das gibst du nur euren Rekrutierern.
-- 2. In Supabase: SQL Editor > New query > alles einfügen > Run.

create table if not exists public.candidates (
  id            bigint primary key,          -- WoT account_id
  name          text not null,
  status        text not null default 'Neu',
  note          text default '',
  contacted_by  text,
  contacted_at  timestamptz,
  added_by      text,
  added_at      timestamptz not null default now(),
  updated_by    text,
  updated_at    timestamptz not null default now(),
  stats         jsonb
);

create or replace function public.touch_candidates() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists candidates_touch on public.candidates;
create trigger candidates_touch before update on public.candidates
  for each row execute function public.touch_candidates();

alter table public.candidates enable row level security;

create or replace function public.solx_key_ok() returns boolean
language sql stable as $$
  select coalesce(current_setting('request.headers', true)::json ->> 'x-clan-key', '')
         = 'HIER-DEIN-CLAN-SCHLUESSEL'
$$;

drop policy if exists "nur mit Clan-Schluessel" on public.candidates;
create policy "nur mit Clan-Schluessel" on public.candidates
  for all to anon
  using (public.solx_key_ok())
  with check (public.solx_key_ok());

grant select, insert, update, delete on public.candidates to anon;
revoke execute on function public.solx_key_ok() from public;
grant execute on function public.solx_key_ok() to anon;
