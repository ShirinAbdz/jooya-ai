export type ExternalJobStatus = "active" | "expired" | "removed" | "unknown";

export type ExternalJobInput = {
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

  source_name: string;
  source_job_id: string | null;
  source_url: string;

  original_published_at: string | null;

  company_name: string | null;
  company_website_url: string | null;
  company_logo_url: string | null;
  company_industry: string | null;
  company_location: string | null;
};

export type JobSourceResult = {
  source: string;
  jobs: ExternalJobInput[];
  fetchedAt: string;
  error?: string;
};

export interface JobSourceAdapter {
  readonly sourceName: string;
  fetchJobs(): Promise<ExternalJobInput[]>;
}
