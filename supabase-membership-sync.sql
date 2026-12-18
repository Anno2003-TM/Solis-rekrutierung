-- SOLX automatic membership workflow. Additive, does not change existing rows on installation.
begin;
alter table public.candidates
  add column if not exists auto_member_previous_status text,
  add column if not exists auto_member_since timestamptz;
create table if not exists public.solx_membership_sync_state (
  singleton boolean primary key default true check(singleton),
  last_observed_at timestamptz not null default '-infinity'
);
alter table public.solx_membership_sync_state enable row level security;
revoke all on public.solx_membership_sync_state from public, anon, authenticated;
insert into public.solx_membership_sync_state(singleton) values(true) on conflict do nothing;

-- Keep the existing guard, with a narrow exception only for the automatic,
-- authenticated roster reconciliation changing a reserved candidate to Aufgenommen.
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
     lower(coalesce(new.updated_by,'')) <> lower(old.reserved_by)
     and not (coalesce(current_setting('solx.membership_sync',true),'')='1'
       and new.updated_by='SOLX-Abgleich' and new.status='Aufgenommen'
       and new.auto_member_previous_status is not null
       and new.contacted_by is not distinct from old.contacted_by
       and new.reserved_by is not distinct from old.reserved_by) then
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

-- Internal helper, deliberately not executable by Web API roles. It receives
-- a complete, validated observation of the public clan roster from the website.
create or replace function public.solx_apply_membership(p_member_ids bigint[],p_observed_at timestamptz)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare last_seen timestamptz; joined_count integer:=0; left_count integer:=0;
begin
  if p_member_ids is null or cardinality(p_member_ids)<1 or cardinality(p_member_ids)>300
    or exists(select 1 from unnest(p_member_ids) as u(member_id) where member_id is null or member_id<=0) then
    raise exception 'Invalid or incomplete clan roster';
  end if;
  if p_observed_at is null or p_observed_at < now()-interval '10 minutes' or p_observed_at > now()+interval '2 minutes' then
    raise exception 'Invalid clan roster observation time';
  end if;
  select last_observed_at into last_seen from public.solx_membership_sync_state where singleton=true for update;
  if p_observed_at<=last_seen then return jsonb_build_object('changed',0,'stale',true); end if;

  perform set_config('solx.membership_sync','1',true);
  update public.candidates c set
    auto_member_previous_status=coalesce(c.auto_member_previous_status,
      case when c.status='Aufgenommen' then coalesce(
        (select h.old_status from public.candidate_history h where h.candidate_id=c.id
         and h.new_status='Aufgenommen' and h.old_status is not null and h.old_status<>'Aufgenommen'
         order by h.event_id desc limit 1),
        case when c.contacted_by is null then 'Neu' else 'Angeschrieben' end)
      else c.status end),
    auto_member_since=coalesce(c.auto_member_since,p_observed_at),
    status='Aufgenommen',updated_by='SOLX-Abgleich'
    where c.id=any(p_member_ids) and (c.auto_member_previous_status is null or c.status<>'Aufgenommen');
  get diagnostics joined_count=row_count;

  -- Only statuses previously managed by this feature are restored. An old manual
  -- Aufgenommen entry which has never been observed in SOLX is left untouched.
  update public.candidates c set
    status=case when c.status='Aufgenommen' then
      case when c.auto_member_previous_status='Probezeit' then 'Im Gespräch' else c.auto_member_previous_status end
      else c.status end,
    auto_member_previous_status=null,auto_member_since=null,updated_by='SOLX-Abgleich'
    where c.auto_member_previous_status is not null and not(c.id=any(p_member_ids));
  get diagnostics left_count=row_count;
  perform set_config('solx.membership_sync','',true);
  update public.solx_membership_sync_state set last_observed_at=p_observed_at where singleton=true;
  return jsonb_build_object('changed',joined_count+left_count,'joined_or_tracked',joined_count,'left',left_count);
end $$;
revoke execute on function public.solx_apply_membership(bigint[],timestamptz) from public, anon, authenticated;

-- Public-facing RPC uses the existing clan key. The website first checks that
-- Wargaming returned the complete actual SOLX roster; no API or clan secret is stored here.
create or replace function public.solx_sync_membership(p_member_ids bigint[],p_observed_at timestamptz)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
begin
  if not public.solx_key_ok() then raise exception 'Invalid clan access'; end if;
  return public.solx_apply_membership(p_member_ids,p_observed_at);
end $$;
revoke execute on function public.solx_sync_membership(bigint[],timestamptz) from public, authenticated;
grant execute on function public.solx_sync_membership(bigint[],timestamptz) to anon;
notify pgrst,'reload schema';
commit;
