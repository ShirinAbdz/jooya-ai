-- Create the agent_runs table for logging AI agent executions.
-- This table stores metadata only (never resume text or job descriptions).

begin;

create table public.agent_runs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  agent       text not null check (agent in ('resume_analyzer', 'resume_tailor_start', 'resume_tailor_finish', 'job_matcher')),
  status      text not null default 'success' check (status in ('success', 'failed')),
  input       jsonb not null default '{}',
  output      jsonb,
  tokens      integer check (tokens >= 0),
  error       text,
  created_at  timestamptz not null default now()
);

create index agent_runs_user_agent_created_idx
  on public.agent_runs (user_id, agent, created_at desc);

alter table public.agent_runs enable row level security;

create policy "Users can view own agent runs"
on public.agent_runs for select to authenticated
using (user_id = (select auth.uid()));

create policy "Users can insert own agent runs"
on public.agent_runs for insert to authenticated
with check (user_id = (select auth.uid()));

-- Users should NOT be able to update or delete their own logs.
grant select, insert on public.agent_runs to authenticated;
grant all on public.agent_runs to service_role;
revoke truncate, references, trigger on public.agent_runs from anon, authenticated;
revoke all on public.agent_runs from anon;

commit;
