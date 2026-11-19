-- Add support for direct and externally aggregated job listings.

BEGIN;

-- Existing jobs remain direct jobs by default.
ALTER TABLE public.jobs
  ADD COLUMN source_type text NOT NULL DEFAULT 'direct',
  ADD COLUMN source_name text,
  ADD COLUMN source_job_id text,
  ADD COLUMN source_url text,
  ADD COLUMN original_published_at timestamptz,
  ADD COLUMN first_seen_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN last_checked_at timestamptz,
  ADD COLUMN expires_at timestamptz,
  ADD COLUMN external_status text,
  ADD COLUMN external_company_name text,
  ADD COLUMN external_company_website_url text,
  ADD COLUMN external_company_logo_url text,
  ADD COLUMN external_company_industry text,
  ADD COLUMN external_company_location text;

-- Preserve the original creation time for existing direct jobs.
UPDATE public.jobs
SET first_seen_at = created_at;

-- External listings do not belong to a Jooya employer account.
ALTER TABLE public.jobs
  ALTER COLUMN employer_id DROP NOT NULL;

-- Validate the listing source.
ALTER TABLE public.jobs
  ADD CONSTRAINT jobs_source_type_check
  CHECK (source_type IN ('direct', 'external'));

-- Keep direct and external listing data consistent.
ALTER TABLE public.jobs
  ADD CONSTRAINT jobs_source_consistency_check
  CHECK (
    (
      source_type = 'direct'
      AND employer_id IS NOT NULL
      AND source_name IS NULL
      AND source_job_id IS NULL
      AND source_url IS NULL
      AND external_status IS NULL
      AND external_company_name IS NULL
      AND external_company_website_url IS NULL
      AND external_company_logo_url IS NULL
      AND external_company_industry IS NULL
      AND external_company_location IS NULL
    )
    OR
    (
      source_type = 'external'
      AND employer_id IS NULL
      AND source_name IS NOT NULL
      AND source_url IS NOT NULL
      AND external_status IS NOT NULL
      AND external_status IN ('active', 'expired', 'removed', 'unknown')
    )
  );

-- Prevent duplicate external listings from the same source.
CREATE UNIQUE INDEX jobs_external_source_id_uidx
  ON public.jobs (source_name, source_job_id)
  WHERE source_type = 'external'
    AND source_job_id IS NOT NULL;

CREATE UNIQUE INDEX jobs_external_source_url_uidx
  ON public.jobs (source_name, source_url)
  WHERE source_type = 'external';

-- Support expiration checks and unified listing queries.
CREATE INDEX jobs_external_expiry_idx
  ON public.jobs (expires_at)
  WHERE source_type = 'external'
    AND status = 'published';

CREATE INDEX jobs_source_type_published_idx
  ON public.jobs (source_type, status, published_at DESC);

COMMIT;
