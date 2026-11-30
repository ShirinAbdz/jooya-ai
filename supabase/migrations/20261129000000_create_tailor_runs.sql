-- Resume Tailor: stores each "tailoring" run so the user can answer questions later.
-- Each row belongs to one user. RLS + grants are both included on purpose
-- (a new table needs the grants too, otherwise we get "permission denied" 42501).

begin;

create table public.tailor_runs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  locale      text not null default 'fa' check (locale in ('fa', 'en')),
  job_text    text not null check (char_length(job_text) <= 15000),
  resume      jsonb not null,                     -- snapshot of the parsed resume used
  analysis    jsonb not null,                     -- job analysis (skills, keywords)
  questions   jsonb not null default '[]'::jsonb, -- questions asked to the user
  answers     jsonb,                              -- the user's answers
  result      jsonb,                              -- verified changes + scores
  status      text not null default 'waiting_user'
              check (status in ('waiting_user', 'done')),
  created_at  timestamptz not null default now()
);

create index tailor_runs_user_created_idx
  on public.tailor_runs (user_id, created_at desc);

alter table public.tailor_runs enable row level security;

-- No subqueries on other tables: avoids policy loops.
create policy "Users can view own tailor runs"
on public.tailor_runs for select to authenticated
using (user_id = (select auth.uid()));

create policy "Users can add own tailor runs"
on public.tailor_runs for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "Users can update own tailor runs"
on public.tailor_runs for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "Users can delete own tailor runs"
on public.tailor_runs for delete to authenticated
using (user_id = (select auth.uid()));

-- Table privileges (RLS decides which rows; these let the table be reached at all).
grant select, insert, update, delete on public.tailor_runs to authenticated;
grant all on public.tailor_runs to service_role;
revoke truncate, references, trigger on public.tailor_runs from anon, authenticated;
revoke all on public.tailor_runs from anon;

commit;
