-- SOLX recruitment workflow: additive migration for the existing candidates table.
-- Run once in Supabase SQL Editor. Safe to rerun. Does not read/change the clan key,
-- existing candidate rows, notes, or existing policies. History begins at activation.
begin;
alter table public.candidates
  add column if not exists reserved_by text,
  add column if not exists reserved_at timestamptz;

create table if not exists public.candidate_history (
  event_id bigint generated always as identity primary key,
  candidate_id bigint not null,
  candidate_name text not null,
  actor text,
  changed_at timestamptz not null default now(),
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  old_status text,
  new_status text,
  old_reserved_by text,
  new_reserved_by text,
  old_contacted_by text,
  new_contacted_by text
);
create index if not exists candidate_history_candidate_idx on public.candidate_history(candidate_id,event_id desc);
alter table public.candidate_history enable row level security;
drop policy if exists solx_history_read on public.candidate_history;
create policy solx_history_read on public.candidate_history for select to anon
  using (public.solx_key_ok());
revoke all on public.candidate_history from public, anon, authenticated;
grant select on public.candidate_history to anon;

-- Stop ordinary stale client writes from replacing another recruiter's reservation/contact.
-- Names are supplied by the existing local profile; the shared clan key is not individual identity verification.
create or replace function public.solx_candidate_guard() returns trigger
language plpgsql set search_path = pg_catalog, public as $$
begin
  if TG_OP = 'DELETE' then
    if old.reserved_by is not null and lower(coalesce(current_setting('solx.actor',true),'')) <> lower(old.reserved_by) then
      raise exception 'Candidate reserved by another recruiter';
    end if;
    return old;
  end if;
  if old.contacted_by is not null and new.contacted_by is distinct from old.contacted_by then
    raise exception 'Contact has already been assigned';
  end if;
  if old.reserved_by is not null and
     (new.status is distinct from old.status or new.contacted_by is distinct from old.contacted_by
      or new.reserved_by is distinct from old.reserved_by) and
     lower(coalesce(new.updated_by,'')) <> lower(old.reserved_by) then
    raise exception 'Candidate reserved by another recruiter';
  end if;
  if new.contacted_by is not null then
    if old.reserved_by is not null and lower(new.contacted_by) <> lower(old.reserved_by) then
      raise exception 'Candidate reserved by another recruiter';
    end if;
    new.reserved_by := null;
    new.reserved_at := null;
  elsif new.status <> 'Neu' then
    new.reserved_by := null;
    new.reserved_at := null;
  end if;
  return new;
end $$;
drop trigger if exists solx_candidate_guard on public.candidates;
create trigger solx_candidate_guard before update or delete on public.candidates
  for each row execute function public.solx_candidate_guard();

-- Only changes to the recruiting workflow are logged, never notes, passwords, or chat messages.
create or replace function public.solx_candidate_audit() returns trigger
language plpgsql security definer set search_path = pg_catalog, public as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.candidate_history(candidate_id,candidate_name,actor,operation,new_status,new_reserved_by,new_contacted_by)
    values(new.id,new.name,new.added_by,'INSERT',new.status,new.reserved_by,new.contacted_by);
    return new;
  elsif TG_OP = 'DELETE' then
    insert into public.candidate_history(candidate_id,candidate_name,actor,operation,old_status,old_reserved_by,old_contacted_by)
    values(old.id,old.name,nullif(current_setting('solx.actor',true),''),'DELETE',old.status,old.reserved_by,old.contacted_by);
    return old;
  elsif new.status is distinct from old.status or new.reserved_by is distinct from old.reserved_by
     or new.contacted_by is distinct from old.contacted_by then
    insert into public.candidate_history(candidate_id,candidate_name,actor,operation,
      old_status,new_status,old_reserved_by,new_reserved_by,old_contacted_by,new_contacted_by)
    values(new.id,new.name,new.updated_by,'UPDATE',old.status,new.status,old.reserved_by,new.reserved_by,old.contacted_by,new.contacted_by);
  end if;
  return new;
end $$;
revoke execute on function public.solx_candidate_audit() from public, anon, authenticated;
drop trigger if exists solx_candidate_audit on public.candidates;
create trigger solx_candidate_audit after insert or update or delete on public.candidates
  for each row execute function public.solx_candidate_audit();

create or replace function public.solx_reserve_candidate(p_id bigint,p_actor text,p_release boolean default false)
returns setof public.candidates
language plpgsql security invoker set search_path = pg_catalog, public as $$
begin
  if not public.solx_key_ok() or coalesce(p_actor,'') !~ '^[A-Za-z0-9_-]{2,24}$' then
    raise exception 'Invalid clan access or recruiter name';
  end if;
  if p_release then
    return query update public.candidates set reserved_by=null,reserved_at=null,updated_by=p_actor
      where id=p_id and lower(reserved_by)=lower(p_actor) and contacted_by is null returning *;
  else
    return query update public.candidates set reserved_by=p_actor,reserved_at=now(),updated_by=p_actor
      where id=p_id and reserved_by is null and contacted_by is null and status='Neu' returning *;
  end if;
end $$;

create or replace function public.solx_claim_candidate(p_id bigint,p_actor text,p_status text,p_force_status boolean default false)
returns setof public.candidates
language plpgsql security invoker set search_path = pg_catalog, public as $$
begin
  if not public.solx_key_ok() or coalesce(p_actor,'') !~ '^[A-Za-z0-9_-]{2,24}$' then
    raise exception 'Invalid clan access or recruiter name';
  end if;
  return query update public.candidates set
    status=case when p_force_status or status='Neu' then 'Angeschrieben' else status end,
    contacted_by=p_actor,contacted_at=now(),reserved_by=null,reserved_at=null,updated_by=p_actor
    where id=p_id and status=p_status and contacted_by is null and status<>'Aussortiert'
      and (reserved_by is null or lower(reserved_by)=lower(p_actor)) returning *;
end $$;

create or replace function public.solx_remove_candidate(p_id bigint,p_actor text)
returns boolean
language plpgsql security invoker set search_path = pg_catalog, public as $$
declare affected integer;
begin
  if not public.solx_key_ok() or coalesce(p_actor,'') !~ '^[A-Za-z0-9_-]{2,24}$' then
    raise exception 'Invalid clan access or recruiter name';
  end if;
  perform set_config('solx.actor', p_actor, true);
  delete from public.candidates where id=p_id and (reserved_by is null or lower(reserved_by)=lower(p_actor));
  get diagnostics affected = row_count;
  return affected = 1;
end $$;
revoke execute on function public.solx_reserve_candidate(bigint,text,boolean) from public, authenticated;
revoke execute on function public.solx_claim_candidate(bigint,text,text,boolean) from public, authenticated;
revoke execute on function public.solx_remove_candidate(bigint,text) from public, authenticated;
grant execute on function public.solx_reserve_candidate(bigint,text,boolean) to anon;
grant execute on function public.solx_claim_candidate(bigint,text,text,boolean) to anon;
grant execute on function public.solx_remove_candidate(bigint,text) to anon;
notify pgrst, 'reload schema';
commit;
