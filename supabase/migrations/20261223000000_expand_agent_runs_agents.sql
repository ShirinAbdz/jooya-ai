begin;

alter table public.agent_runs
  drop constraint if exists agent_runs_agent_check;

alter table public.agent_runs
  add constraint agent_runs_agent_check
  check (
    agent in (
      'resume_analyzer',
      'resume_tailor_start',
      'resume_tailor_finish',
      'job_matcher',
      'application_coach',
      'job_writer',
      'candidate_finder',
      'resume_screener',
      'candidate_evaluator'
    )
  );

commit;
