-- Create the saved_jobs table (bookmarks).
-- The code already queries it in SaveJobButton, /jobs/[id], saved-jobs page and
-- the seeker dashboard, but no migration ever created it.

begin;

create table public.saved_jobs (
  id          uuid primary key default gen_random_uuid(),
  seeker_id   uuid not null references public.seeker_profiles(id) on delete cascade,
  job_id      uuid not null references public.jobs(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (seeker_id, job_id)          -- one bookmark per job per seeker
);

create index saved_jobs_seeker_created_idx
  on public.saved_jobs (seeker_id, created_at desc);

alter table public.saved_jobs enable row level security;

-- No subqueries on other tables: avoids policy loops.
create policy "Seekers can view own saved jobs"
on public.saved_jobs for select to authenticated
using (seeker_id = (select auth.uid()));

create policy "Seekers can save jobs"
on public.saved_jobs for insert to authenticated
with check (seeker_id = (select auth.uid()));

create policy "Seekers can remove own saved jobs"
on public.saved_jobs for delete to authenticated
using (seeker_id = (select auth.uid()));

grant select, insert, delete on public.saved_jobs to authenticated;
grant all on public.saved_jobs to service_role;
revoke truncate, references, trigger on public.saved_jobs from anon, authenticated;
revoke all on public.saved_jobs from anon;

commit;
