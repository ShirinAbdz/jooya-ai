-- Fixes: "infinite recursion detected in policy for relation jobs" (42P17)
--
-- Cause: the jobs INSERT/UPDATE/DELETE policies query public.profiles directly.
-- profiles has a policy ("Employers can view applicants basic profiles") that
-- queries applications -> jobs, so Postgres detects a loop:
--   jobs policy -> profiles policy -> applications policy -> jobs
--
-- Fix: do the "is this user an employer?" check inside a SECURITY DEFINER
-- function. It reads profiles without applying profiles' RLS policies,
-- which breaks the loop. It only ever answers about the caller (auth.uid()).

begin;

create or replace function public.is_employer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'employer'
  );
$$;

revoke all on function public.is_employer() from public, anon;
grant execute on function public.is_employer() to authenticated;

-- INSERT
drop policy if exists "Employers can create their own jobs" on public.jobs;
create policy "Employers can create their own jobs"
on public.jobs
for insert
to authenticated
with check (
  employer_id = (select auth.uid())
  and public.is_employer()
);

-- UPDATE
drop policy if exists "Employers can update their own jobs" on public.jobs;
create policy "Employers can update their own jobs"
on public.jobs
for update
to authenticated
using (employer_id = (select auth.uid()))
with check (
  employer_id = (select auth.uid())
  and public.is_employer()
);

-- DELETE
drop policy if exists "Employers can delete their own jobs" on public.jobs;
create policy "Employers can delete their own jobs"
on public.jobs
for delete
to authenticated
using (
  employer_id = (select auth.uid())
  and public.is_employer()
);

commit;
