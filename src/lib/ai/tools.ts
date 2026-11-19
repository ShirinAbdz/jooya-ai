
import { tool } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { overlap } from "./text";

export type SeenJob = {
  title: string;
  company: string;
  skills: string[];
};

type JobRow = {
  id: string;
  title: string;
  description: string;
  skills: string[] | null;
  location: string | null;
  workplace_type: "remote" | "hybrid" | "onsite" | null;
  employment_type:
    | "full_time"
    | "part_time"
    | "contract"
    | "internship"
    | null;
  company_name: string | null;
  published_at: string | null;
};

const employmentTypes = [
  "full_time",
  "part_time",
  "contract",
  "internship",
] as const;

export function makeJobTools(
  supabase: SupabaseClient,
  resumeSkills: string[],
) {
  const seen = new Map<string, SeenJob>();

  const remember = (job: JobRow) => {
    seen.set(job.id, {
      title: job.title,
      company: job.company_name ?? "",
      skills: job.skills ?? [],
    });
  };

  const tools = {
    search_jobs: tool({
      description:
        "Search published jobs by title, description, skills, or keywords. Returns up to 8 relevant jobs.",

      inputSchema: z.object({
        query: z.string().min(2).max(200),
        employmentType: z.enum(employmentTypes).optional(),
        workplaceType: z
          .enum(["remote", "hybrid", "onsite"])
          .optional(),
      }),

      execute: async ({ query, employmentType, workplaceType }) => {
        const words = query
          .toLocaleLowerCase()
          .split(/[^\p{L}\p{N}]+/u)
          .filter((word) => word.length > 1)
          .slice(0, 8);

        if (!words.length) return [];

        let request = supabase
          .from("public_jobs")
          .select(
            "id,title,description,skills,location,workplace_type,employment_type,company_name,published_at",
          )
          .order("published_at", { ascending: false })
          .limit(100);

        if (employmentType) {
          request = request.eq("employment_type", employmentType);
        }

        if (workplaceType) {
          request = request.eq("workplace_type", workplaceType);
        }

        const { data, error } = await request;

        if (error || !data) {
          return { error: "job_search_failed" };
        }

        const rows = data as JobRow[];

        const matches = rows.filter((job) => {
          const searchableText = [
            job.title,
            job.description,
            job.company_name ?? "",
            ...(job.skills ?? []),
          ]
            .join(" ")
            .toLocaleLowerCase();

          return words.some((word) =>
            searchableText.includes(word),
          );
        });

        const results = matches.slice(0, 8);

        results.forEach(remember);

        return results;
      },
    }),

    get_job: tool({
      description: "Get the full details of a published job by its ID.",

      inputSchema: z.object({
        jobId: z.string().uuid(),
      }),

      execute: async ({ jobId }) => {
        const { data, error } = await supabase
          .from("public_jobs")
          .select(
            "id,title,description,skills,location,workplace_type,employment_type,company_name,published_at",
          )
          .eq("id", jobId)
          .single();

        if (error || !data) {
          return { error: "job_not_found" };
        }

        remember(data as JobRow);

        return data;
      },
    }),

    score_match: tool({
      description:
        "Calculate a deterministic skill-overlap score from 0 to 100 for a job found earlier.",

      inputSchema: z.object({
        jobId: z.string().uuid(),
      }),

      execute: async ({ jobId }) => {
        const job = seen.get(jobId);

        if (!job) {
          return { error: "search_for_job_first" };
        }

        return overlap(resumeSkills, job.skills);
      },
    }),
  };

  return { tools, seen };
}
