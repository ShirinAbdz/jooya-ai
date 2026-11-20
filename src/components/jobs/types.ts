export type PublicJob = {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  location: string | null;
  workplace_type: "remote" | "hybrid" | "onsite" | null;
  employment_type: "full_time" | "part_time" | "contract" | "internship" | null;
  experience_level: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: "USD" | "EUR" | "IRR" | null;
  salary_period: "hourly" | "monthly" | "yearly" | null;
  published_at: string | null;
  created_at: string;

  company_name: string | null;
  industry: string | null;
  logo_url: string | null;
  website_url: string | null;
  company_location: string | null;

  // Job source
  source_type: "direct" | "external";
  source_name: string | null;
  source_job_id: string | null;
  source_url: string | null;

  // External job tracking
  original_published_at: string | null;
  first_seen_at: string;
  last_checked_at: string | null;
  expires_at: string | null;
  external_status: "active" | "expired" | "removed" | "unknown" | null;
};
