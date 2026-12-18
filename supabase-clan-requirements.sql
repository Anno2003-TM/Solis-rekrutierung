-- SOLX: one shared set of recruitment requirements. Additive, rerunnable migration.
-- Candidate records and the existing clan key are not modified.
begin;
create or replace function public.solx_valid_requirements(v jsonb)
returns boolean language plpgsql immutable set search_path=pg_catalog,public as $$
declare k text; n numeric; limits jsonb := '{"dpg":[0,15000,1],"t10b":[0,100000,1],"wr":[0,100,0],"days":[1,60,1],"inact":[0,100,0],"b30":[0,10000,1],"rbmin":[0,10000,1]}'::jsonb;
begin
  if v is null or jsonb_typeof(v) <> 'object' then return false; end if;
  if (select count(*) from jsonb_object_keys(v)) <> 9 then return false; end if;
  for k in select jsonb_object_keys(limits) loop
    if jsonb_typeof(v->k) is distinct from 'number' then return false; end if;
    n := (v->>k)::numeric;
    if n < (limits->k->>0)::numeric or n > (limits->k->>1)::numeric or ((limits->k->>2)::integer=1 and trunc(n)<>n) then return false; end if;
  end loop;
  return coalesce(jsonb_typeof(v->'noclan')='string' and (v->>'noclan') in ('0','1') and jsonb_typeof(v->'lang')='string' and (v->>'lang') in ('','de'),false);
end $$;

create table if not exists public.solx_clan_requirements (
  singleton integer primary key default 1 check(singleton=1),
  criteria jsonb not null check(public.solx_valid_requirements(criteria)),
  revision bigint not null default 1 check(revision>=1),
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.solx_clan_requirements enable row level security;
revoke all on public.solx_clan_requirements from public, anon, authenticated;
insert into public.solx_clan_requirements(singleton,criteria)
values(1,'{"dpg":2500,"t10b":50,"wr":0,"days":7,"noclan":"1","inact":50,"lang":"de","b30":100,"rbmin":0}'::jsonb)
on conflict(singleton) do nothing;

create or replace function public.solx_get_requirements()
returns jsonb language plpgsql stable security definer set search_path=pg_catalog,public as $$
declare result jsonb;
begin
  if not coalesce(public.solx_key_ok(),false) then raise exception 'Clan key required' using errcode='42501'; end if;
  select jsonb_build_object('values',r.criteria,'revision',r.revision,'updated_at',r.updated_at,'updated_by',r.updated_by)
    into result from public.solx_clan_requirements r where singleton=1;
  return result;
end $$;

-- Compare-and-swap: simultaneous edits cannot silently replace each other.
-- The actor is a self-entered WoT name, not a separately authenticated identity.
create or replace function public.solx_save_requirements(p_values jsonb,p_revision bigint,p_actor text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare result jsonb;
begin
  if not coalesce(public.solx_key_ok(),false) then raise exception 'Clan key required' using errcode='42501'; end if;
  if not public.solx_valid_requirements(p_values) or p_actor is null or p_actor !~ '^[A-Za-z0-9_-]{2,24}$' or p_revision is null then raise exception 'Invalid requirements or recruiter' using errcode='22023'; end if;
  update public.solx_clan_requirements r set criteria=p_values,revision=r.revision+1,updated_at=clock_timestamp(),updated_by=p_actor
    where r.singleton=1 and r.revision=p_revision
    returning jsonb_build_object('values',r.criteria,'revision',r.revision,'updated_at',r.updated_at,'updated_by',r.updated_by) into result;
  return result;
end $$;

-- Only the four non-sensitive Scout collection settings are public, so scheduled
-- GitHub runs need no clan password. No user names, notes or candidate data.
create or replace function public.solx_scout_requirements()
returns jsonb language sql stable security definer set search_path=pg_catalog,public as $$
  select jsonb_build_object('dpg',r.criteria->'dpg','t10b',r.criteria->'t10b','days',r.criteria->'days','inact',r.criteria->'inact')
    from public.solx_clan_requirements r where singleton=1
$$;
revoke all on function public.solx_valid_requirements(jsonb) from public,anon,authenticated;
revoke all on function public.solx_get_requirements() from public,anon,authenticated;
revoke all on function public.solx_save_requirements(jsonb,bigint,text) from public,anon,authenticated;
revoke all on function public.solx_scout_requirements() from public,anon,authenticated;
grant execute on function public.solx_get_requirements() to anon,authenticated;
grant execute on function public.solx_save_requirements(jsonb,bigint,text) to anon,authenticated;
grant execute on function public.solx_scout_requirements() to anon,authenticated;
notify pgrst,'reload schema';
commit;
