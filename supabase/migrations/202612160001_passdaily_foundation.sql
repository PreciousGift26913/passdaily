-- PASS Daily account, personal reading and group programme foundation.
-- Apply this migration in the Supabase SQL Editor for the PASS Daily project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.reading_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  track_support text not null default 'both' check (track_support in ('individual','group','both')),
  reading_days integer not null check (reading_days > 0),
  calendar_days integer not null check (calendar_days >= reading_days),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reading_plan_days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.reading_plans(id) on delete cascade,
  sequence_day integer not null check (sequence_day > 0),
  calendar_day_offset integer not null check (calendar_day_offset >= 0),
  week_number integer not null check (week_number > 0),
  reading_reference text not null,
  title text,
  introduction text,
  is_pause_day boolean not null default false,
  unique (plan_id, sequence_day),
  unique (plan_id, calendar_day_offset)
);

create table if not exists public.group_programmes (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.reading_plans(id),
  title text not null,
  description text,
  start_date date not null,
  end_date date not null,
  timezone text not null default 'UTC',
  group_code text not null unique,
  status text not null default 'draft' check (status in ('draft','registration','active','completed','cancelled')),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table if not exists public.group_memberships (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.group_programmes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member','facilitator')),
  status text not null default 'active' check (status in ('invited','active','withdrawn')),
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.plan_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid not null references public.reading_plans(id),
  track_type text not null check (track_type in ('individual','group')),
  group_id uuid references public.group_programmes(id) on delete set null,
  start_date date not null,
  timezone text not null default 'UTC',
  reminder_time time,
  reminder_channels jsonb not null default '{"in_app":true,"email":false,"push":false}'::jsonb,
  status text not null default 'active' check (status in ('active','paused','completed','withdrawn')),
  created_at timestamptz not null default now(),
  check ((track_type = 'individual' and group_id is null) or (track_type = 'group' and group_id is not null))
);

create unique index if not exists one_active_individual_enrollment
on public.plan_enrollments(user_id, plan_id)
where track_type = 'individual' and status = 'active';

create unique index if not exists one_group_enrollment_per_member
on public.plan_enrollments(user_id, group_id)
where track_type = 'group' and group_id is not null and status <> 'withdrawn';

create table if not exists public.reading_completions (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.plan_enrollments(id) on delete cascade,
  plan_day_id uuid not null references public.reading_plan_days(id),
  completed_at timestamptz not null default now(),
  unique (enrollment_id, plan_day_id)
);

create table if not exists public.reading_reflections (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.plan_enrollments(id) on delete cascade,
  plan_day_id uuid not null references public.reading_plan_days(id),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reflection_text text not null,
  visibility text not null default 'private' check (visibility in ('private','group')),
  updated_at timestamptz not null default now(),
  unique (enrollment_id, plan_day_id)
);

create table if not exists public.training_modules (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.reading_plans(id) on delete cascade,
  group_id uuid references public.group_programmes(id) on delete cascade,
  title text not null,
  summary text,
  content_markdown text not null default '',
  sequence_number integer not null default 1,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (plan_id is not null or group_id is not null)
);

create table if not exists public.training_completions (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.training_modules(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (module_id, user_id)
);

create table if not exists public.group_meetings (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.group_programmes(id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  meeting_url text,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists public.group_checkins (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.group_programmes(id) on delete cascade,
  meeting_id uuid references public.group_meetings(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  attendance text not null default 'not_recorded' check (attendance in ('present','absent','not_recorded')),
  report_text text,
  submitted_at timestamptz not null default now(),
  unique (meeting_id, user_id)
);

create or replace function public.is_group_member(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.group_memberships gm
    where gm.group_id = target_group
      and gm.user_id = auth.uid()
      and gm.status = 'active'
  );
$$;

create or replace function public.is_group_facilitator(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.group_memberships gm
    where gm.group_id = target_group
      and gm.user_id = auth.uid()
      and gm.status = 'active'
      and gm.role = 'facilitator'
  );
$$;

create or replace function public.enforce_sequential_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_sequence integer;
  expected_plan uuid;
  target_plan uuid;
begin
  select d.sequence_day, d.plan_id
    into target_sequence, target_plan
  from public.reading_plan_days d
  where d.id = new.plan_day_id;

  select e.plan_id into expected_plan
  from public.plan_enrollments e
  where e.id = new.enrollment_id;

  if target_plan is distinct from expected_plan then
    raise exception 'This reading does not belong to the enrolled plan.';
  end if;

  if target_sequence > 1 and not exists (
    select 1
    from public.reading_completions rc
    join public.reading_plan_days prior_day on prior_day.id = rc.plan_day_id
    where rc.enrollment_id = new.enrollment_id
      and prior_day.sequence_day = target_sequence - 1
  ) then
    raise exception 'Complete the previous reading before marking this day complete.';
  end if;

  return new;
end;
$$;

drop trigger if exists reading_completion_sequence_guard on public.reading_completions;
create trigger reading_completion_sequence_guard
before insert on public.reading_completions
for each row execute procedure public.enforce_sequential_completion();

create or replace function public.prevent_out_of_order_completion_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $
declare
  removed_sequence integer;
begin
  select sequence_day into removed_sequence
  from public.reading_plan_days
  where id = old.plan_day_id;

  if exists (
    select 1
    from public.reading_completions rc
    join public.reading_plan_days later_day on later_day.id = rc.plan_day_id
    where rc.enrollment_id = old.enrollment_id
      and later_day.sequence_day > removed_sequence
  ) then
    raise exception 'You cannot undo this reading while later readings remain completed. Undo later readings first.';
  end if;
  return old;
end;
$;

drop trigger if exists reading_completion_delete_guard on public.reading_completions;
create trigger reading_completion_delete_guard
before delete on public.reading_completions
for each row execute procedure public.prevent_out_of_order_completion_delete();

create or replace function public.validate_reading_reflection()
returns trigger
language plpgsql
security definer
set search_path = public
as $
declare
  target_sequence integer;
  target_plan uuid;
  enrolled_plan uuid;
  enrolled_group uuid;
begin
  select d.sequence_day, d.plan_id
    into target_sequence, target_plan
  from public.reading_plan_days d
  where d.id = new.plan_day_id;

  select e.plan_id, e.group_id
    into enrolled_plan, enrolled_group
  from public.plan_enrollments e
  where e.id = new.enrollment_id and e.user_id = new.user_id;

  if target_plan is distinct from enrolled_plan then
    raise exception 'This reflection does not belong to the enrolled reading plan.';
  end if;

  if target_sequence > 1 and not exists (
    select 1
    from public.reading_completions rc
    join public.reading_plan_days prior_day on prior_day.id = rc.plan_day_id
    where rc.enrollment_id = new.enrollment_id
      and prior_day.sequence_day = target_sequence - 1
  ) then
    raise exception 'This reading is still locked. Complete the previous reading before saving a reflection.';
  end if;

  if new.visibility = 'group' and enrolled_group is null then
    raise exception 'Group sharing is available only for a group reading programme.';
  end if;

  new.updated_at = now();
  return new;
end;
$;

drop trigger if exists reading_reflection_guard on public.reading_reflections;
create trigger reading_reflection_guard
before insert or update on public.reading_reflections
for each row execute procedure public.validate_reading_reflection();

alter table public.profiles enable row level security;
alter table public.reading_plans enable row level security;
alter table public.reading_plan_days enable row level security;
alter table public.group_programmes enable row level security;
alter table public.group_memberships enable row level security;
alter table public.plan_enrollments enable row level security;
alter table public.reading_completions enable row level security;
alter table public.reading_reflections enable row level security;
alter table public.training_modules enable row level security;
alter table public.training_completions enable row level security;
alter table public.group_meetings enable row level security;
alter table public.group_checkins enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "published_plans_read" on public.reading_plans;
create policy "published_plans_read" on public.reading_plans for select using (is_published);
drop policy if exists "published_plan_days_read" on public.reading_plan_days;
create policy "published_plan_days_read" on public.reading_plan_days for select using (
  exists (select 1 from public.reading_plans p where p.id = plan_id and p.is_published)
);

drop policy if exists "groups_read_open_or_member" on public.group_programmes;
create policy "groups_read_open_or_member" on public.group_programmes for select using (
  created_by = auth.uid() or status in ('registration','active') or public.is_group_member(id)
);
drop policy if exists "groups_create_own" on public.group_programmes;
create policy "groups_create_own" on public.group_programmes for insert with check (created_by = auth.uid());
drop policy if exists "groups_update_facilitator" on public.group_programmes;
create policy "groups_update_facilitator" on public.group_programmes for update using (public.is_group_facilitator(id) or created_by = auth.uid());

drop policy if exists "members_read_group" on public.group_memberships;
create policy "members_read_group" on public.group_memberships for select using (user_id = auth.uid() or public.is_group_member(group_id));
drop policy if exists "members_insert_facilitator" on public.group_memberships;
create policy "members_insert_facilitator" on public.group_memberships for insert with check (
  public.is_group_facilitator(group_id) or exists (
    select 1 from public.group_programmes gp where gp.id = group_id and gp.created_by = auth.uid() and user_id = auth.uid() and role = 'facilitator'
  )
);
drop policy if exists "members_update_facilitator" on public.group_memberships;
create policy "members_update_facilitator" on public.group_memberships for update using (public.is_group_facilitator(group_id));

drop policy if exists "enrollments_read_own_or_facilitator" on public.plan_enrollments;
create policy "enrollments_read_own_or_facilitator" on public.plan_enrollments for select using (
  user_id = auth.uid() or (group_id is not null and public.is_group_facilitator(group_id))
);
drop policy if exists "enrollments_create_own" on public.plan_enrollments;
create policy "enrollments_create_own" on public.plan_enrollments for insert with check (
  user_id = auth.uid() and (
    (track_type = 'individual' and group_id is null) or
    (track_type = 'group' and group_id is not null and public.is_group_member(group_id))
  )
);
drop policy if exists "enrollments_update_own" on public.plan_enrollments;
create policy "enrollments_update_own" on public.plan_enrollments for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "completions_read_own_or_facilitator" on public.reading_completions;
create policy "completions_read_own_or_facilitator" on public.reading_completions for select using (
  exists (select 1 from public.plan_enrollments e where e.id = enrollment_id and (
    e.user_id = auth.uid() or (e.group_id is not null and public.is_group_facilitator(e.group_id))
  ))
);
drop policy if exists "completions_insert_own" on public.reading_completions;
create policy "completions_insert_own" on public.reading_completions for insert with check (
  exists (select 1 from public.plan_enrollments e where e.id = enrollment_id and e.user_id = auth.uid())
);
drop policy if exists "completions_delete_own" on public.reading_completions;
create policy "completions_delete_own" on public.reading_completions for delete using (
  exists (select 1 from public.plan_enrollments e where e.id = enrollment_id and e.user_id = auth.uid())
);

drop policy if exists "reflections_read_owner_or_shared_group" on public.reading_reflections;
create policy "reflections_read_owner_or_shared_group" on public.reading_reflections for select using (
  user_id = auth.uid() or (
    visibility = 'group' and exists (
      select 1 from public.plan_enrollments e
      where e.id = enrollment_id and e.group_id is not null and public.is_group_member(e.group_id)
    )
  )
);
drop policy if exists "reflections_insert_own" on public.reading_reflections;
create policy "reflections_insert_own" on public.reading_reflections for insert with check (
  user_id = auth.uid() and exists (select 1 from public.plan_enrollments e where e.id = enrollment_id and e.user_id = auth.uid())
);
drop policy if exists "reflections_update_own" on public.reading_reflections;
create policy "reflections_update_own" on public.reading_reflections for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "reflections_delete_own" on public.reading_reflections;
create policy "reflections_delete_own" on public.reading_reflections for delete using (user_id = auth.uid());

drop policy if exists "training_read_published" on public.training_modules;
create policy "training_read_published" on public.training_modules for select using (
  is_published and (group_id is null or public.is_group_member(group_id))
);
drop policy if exists "training_completions_own" on public.training_completions;
create policy "training_completions_own" on public.training_completions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "meetings_read_group" on public.group_meetings;
create policy "meetings_read_group" on public.group_meetings for select using (public.is_group_member(group_id));
drop policy if exists "meetings_manage_facilitator" on public.group_meetings;
create policy "meetings_manage_facilitator" on public.group_meetings for all using (public.is_group_facilitator(group_id)) with check (public.is_group_facilitator(group_id));

drop policy if exists "checkins_read_own_or_facilitator" on public.group_checkins;
create policy "checkins_read_own_or_facilitator" on public.group_checkins for select using (user_id = auth.uid() or public.is_group_facilitator(group_id));
drop policy if exists "checkins_insert_own" on public.group_checkins;
create policy "checkins_insert_own" on public.group_checkins for insert with check (user_id = auth.uid() and public.is_group_member(group_id));
drop policy if exists "checkins_update_own_or_facilitator" on public.group_checkins;
create policy "checkins_update_own_or_facilitator" on public.group_checkins for update using (user_id = auth.uid() or public.is_group_facilitator(group_id));

create index if not exists plan_enrollments_user_idx on public.plan_enrollments(user_id, status);
create index if not exists group_memberships_user_idx on public.group_memberships(user_id, status);
create index if not exists reading_completions_enrollment_idx on public.reading_completions(enrollment_id);
create index if not exists group_meetings_group_date_idx on public.group_meetings(group_id, starts_at);
create index if not exists group_checkins_group_idx on public.group_checkins(group_id, user_id);
