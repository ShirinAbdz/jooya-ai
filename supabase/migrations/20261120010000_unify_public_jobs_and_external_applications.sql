-- Only allow applications to direct Jooya jobs.
DROP POLICY IF EXISTS "Seekers can apply to published jobs"
ON public.applications;

CREATE POLICY "Seekers can apply to published jobs"
ON public.applications
FOR INSERT
TO authenticated
WITH CHECK (
  seeker_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE profiles.id = (SELECT auth.uid())
      AND profiles.role = 'seeker'
  )
  AND EXISTS (
    SELECT 1
    FROM public.jobs
    WHERE jobs.id = applications.job_id
      AND jobs.status = 'published'
      AND jobs.source_type = 'direct'
  )
);

-- Unified public view for direct and external jobs.
CREATE OR REPLACE VIEW public.public_jobs
WITH (security_invoker = false)
AS
SELECT
  j.id,
  j.title,
  j.description,
  j.requirements,
  j.responsibilities,
  j.skills,
  j.location,
  j.workplace_type,
  j.employment_type,
  j.experience_level,
  j.salary_min,
  j.salary_max,
  j.salary_currency,
  j.salary_period,
  j.published_at,
  j.created_at,

  COALESCE(ep.company_name, j.external_company_name) AS company_name,
  COALESCE(ep.industry, j.external_company_industry) AS industry,
  COALESCE(ep.logo_url, j.external_company_logo_url) AS logo_url,
  COALESCE(ep.website_url, j.external_company_website_url) AS website_url,
  COALESCE(ep.location, j.external_company_location) AS company_location,

  j.source_type,
  j.source_name,
  j.source_job_id,
  j.source_url,
  j.original_published_at,
  j.first_seen_at,
  j.last_checked_at,
  j.expires_at,
  j.external_status

FROM public.jobs j
LEFT JOIN public.employer_profiles ep
  ON ep.id = j.employer_id

WHERE
  j.status = 'published'
  AND (
    j.source_type = 'direct'
    OR (
      j.source_type = 'external'
      AND j.external_status = 'active'
      AND (
        j.expires_at IS NULL
        OR j.expires_at > now()
      )
    )
  );