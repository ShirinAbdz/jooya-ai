-- DRAFT: Milestone 1. Do NOT run before reading the explanation in chat.
-- Purpose:
--   1) A signed-in user can no longer change their own profiles.role.
--   2) An employer can only change applications.status (not cover letter, seeker, job...).
--   3) New seekers automatically get a seeker_profiles row (fixes foreign-key errors
--      when applying to a job / saving a job before filling the profile form).
--   4) Backfill the missing seeker_profiles rows for existing seekers.
--
-- How the guards work: requests coming from the browser carry a logged-in user,
-- so auth.uid() is NOT null. Server-side admin code (service key) and the SQL editor
-- have auth.uid() = null, so legitimate internal changes are still possible.

begin;

-- 1) Block role changes from the client ------------------------------------------------
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'profiles.role cannot be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_change on public.profiles;
create trigger profiles_prevent_role_change
  before update of role on public.profiles
  for each row execute function public.prevent_role_change();

-- 2) Employers may only change the status of an application ---------------------------
create or replace function public.restrict_application_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and (
       new.job_id       is distinct from old.job_id
    or new.seeker_id    is distinct from old.seeker_id
    or new.cover_letter is distinct from old.cover_letter
    or new.resume_url   is distinct from old.resume_url
    or new.created_at   is distinct from old.created_at
  ) then
    raise exception 'only applications.status can be updated' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists applications_restrict_updates on public.applications;
create trigger applications_restrict_updates
  before update on public.applications
  for each row execute function public.restrict_application_updates();

-- 3) Create the seeker_profiles row at signup -------------------------------------------
-- Same function as before, plus one insert for seekers.
-- (Employers are not created here because employer_profiles.company_name is required.)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_role text;
begin
  selected_role := coalesce(new.raw_user_meta_data ->> 'role', 'seeker');

  if selected_role not in ('seeker', 'employer') then
    selected_role := 'seeker';
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), selected_role);

  if selected_role = 'seeker' then
    insert into public.seeker_profiles (id) values (new.id)
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

-- 4) Backfill existing seekers ----------------------------------------------------------
insert into public.seeker_profiles (id)
select p.id from public.profiles p
where p.role = 'seeker'
on conflict (id) do nothing;

commit;
