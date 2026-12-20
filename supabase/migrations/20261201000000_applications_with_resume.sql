-- Apply with a resume (optional).
-- When a seeker applies, a COPY of the chosen resume is stored with the application,
-- so the employer sees exactly what was sent, even if the seeker later deletes or
-- replaces their own resume.
--
-- Access: the seeker owns the copy; the employer of THAT job can read it.
-- The employer check lives in a SECURITY DEFINER function so we do not create
-- policy loops again (jobs -> applications -> jobs).

begin;

-- 1) New columns on applications --------------------------------------------------------
alter table public.applications
  add column resume_path   text,   -- path inside the "application-resumes" bucket
  add column resume_name   text,   -- original file name (for the download)
  add column resume_parsed jsonb;  -- parsed resume snapshot (validated with Zod in code)

-- The copy must live in the applicant's own folder: <seeker id>/<application id>.pdf
alter table public.applications
  add constraint applications_resume_path_check
  check (resume_path is null or resume_path like seeker_id::text || '/%');

-- 2) Employers may still only change the status (add the new columns to the guard) ------
create or replace function public.restrict_application_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and (
       new.job_id        is distinct from old.job_id
    or new.seeker_id     is distinct from old.seeker_id
    or new.cover_letter  is distinct from old.cover_letter
    or new.resume_url    is distinct from old.resume_url
    or new.resume_path   is distinct from old.resume_path
    or new.resume_name   is distinct from old.resume_name
    or new.resume_parsed is distinct from old.resume_parsed
    or new.created_at    is distinct from old.created_at
  ) then
    raise exception 'only applications.status can be updated' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- 3) "Is this file attached to an application for one of MY jobs?" -----------------------
create or replace function public.employer_can_read_application_resume(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.applications a
    join public.jobs j on j.id = a.job_id
    where a.resume_path = object_name
      and j.employer_id = (select auth.uid())
  );
$$;

revoke all on function public.employer_can_read_application_resume(text) from public, anon;
grant execute on function public.employer_can_read_application_resume(text) to authenticated;

-- 4) Private bucket for the copies: PDF only, max 2 MB ----------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('application-resumes', 'application-resumes', false, 2097152, array['application/pdf'])
on conflict (id) do nothing;

-- Seeker: upload and clean up in their own folder.
create policy "Seekers can upload application resume copies"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'application-resumes'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Seekers can delete own application resume copies"
on storage.objects for delete to authenticated
using (
  bucket_id = 'application-resumes'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Read: the seeker (owner) or the employer of that job.
create policy "Owner or job employer can read application resume copies"
on storage.objects for select to authenticated
using (
  bucket_id = 'application-resumes'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.employer_can_read_application_resume(name)
  )
);

commit;
