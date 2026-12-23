begin;

create or replace function public.search_candidates_for_employer(search_terms text[])
returns table (
  candidate_id uuid,
  headline text,
  skills text[],
  experience_years integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    seeker.id,
    seeker.headline,
    coalesce(seeker.skills, array[]::text[]),
    coalesce(seeker.experience_years, 0)
  from public.seeker_profiles as seeker
  join public.profiles as account on account.id = seeker.id
  where public.is_employer()
    and account.role = 'seeker'
    and coalesce(cardinality(search_terms), 0) > 0
    and (
      exists (
        select 1
        from unnest(coalesce(seeker.skills, array[]::text[])) as skills(skill)
        cross join unnest(search_terms) as terms(term)
        where nullif(trim(term), '') is not null
          and position(lower(trim(term)) in lower(skill)) > 0
      )
      or exists (
        select 1
        from unnest(search_terms) as terms(term)
        where nullif(trim(term), '') is not null
          and position(lower(trim(term)) in lower(coalesce(seeker.headline, ''))) > 0
      )
    )
  order by (
    select count(*)
    from unnest(coalesce(seeker.skills, array[]::text[])) as skills(skill)
    cross join unnest(coalesce(search_terms, array[]::text[])) as terms(term)
    where nullif(trim(term), '') is not null
      and position(lower(trim(term)) in lower(skill)) > 0
  ) desc
  limit 100;
$$;

revoke all on function public.search_candidates_for_employer(text[]) from public, anon;
grant execute on function public.search_candidates_for_employer(text[]) to authenticated;

commit;
