export type PublicJob = {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
  location: string | null;
  workplace_type: "remote" | "hybrid" | "onsite" | null;
  employment_type:
    | "full_time"
    | "part_time"
    | "contract"
    | "internship"
    | null;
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
};