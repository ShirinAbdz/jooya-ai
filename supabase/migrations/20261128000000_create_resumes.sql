-- Milestone: Resumes (step 1: table + private storage bucket).
-- Employer access (resume attached to an application) comes in a later migration,
-- using a SECURITY DEFINER helper so we do not create policy loops again.

begin;

-- 1) Table ------------------------------------------------------------------------------
create table public.resumes (
  id          uuid primary key default gen_random_uuid(),
  seeker_id   uuid not null references public.seeker_profiles(id) on delete cascade,
  file_name   text not null check (char_length(file_name) between 1 and 200),
  file_path   text not null,                       -- path inside the "resumes" bucket
  file_size   integer not null check (file_size > 0 and file_size <= 2097152), -- max 2 MB
  mime_type   text not null check (mime_type = 'application/pdf'),
  status      text not null default 'uploaded'
              check (status in ('uploaded', 'parsed', 'failed')),
  parsed      jsonb,                               -- structured resume (validated with Zod in code)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index resumes_seeker_created_idx
  on public.resumes (seeker_id, created_at desc);

-- Reuse the existing generic "set updated_at = now()" trigger function.
create trigger set_resume_updated_at
  before update on public.resumes
  for each row execute function public.update_profile_updated_at();

-- 2) RLS: a seeker only sees and manages their own resumes -------------------------------
-- (No subqueries on other tables here, on purpose: avoids recursion.)
alter table public.resumes enable row level security;

create policy "Seekers can view own resumes"
on public.resumes for select to authenticated
using (seeker_id = (select auth.uid()));

create policy "Seekers can add own resumes"
on public.resumes for insert to authenticated
with check (seeker_id = (select auth.uid()));

create policy "Seekers can update own resumes"
on public.resumes for update to authenticated
using (seeker_id = (select auth.uid()))
with check (seeker_id = (select auth.uid()));

create policy "Seekers can delete own resumes"
on public.resumes for delete to authenticated
using (seeker_id = (select auth.uid()));

-- 3) Private storage bucket: PDF only, max 2 MB, not public ------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 2097152, array['application/pdf'])
on conflict (id) do nothing;

-- File paths look like:  <user id>/<resume id>.pdf
-- so the first folder must equal the caller's user id.
create policy "Seekers can read own resume files"
on storage.objects for select to authenticated
using (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Seekers can upload own resume files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Seekers can delete own resume files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'resumes'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

commit;
