import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import { deduplicateExternalJobs } from "./deduplicate";
import { normalizeExternalJob } from "./normalize";
import type { ExternalJobInput } from "./types";

type SyncError = {
  source: string;
  url: string;
  message: string;
};

type SyncResult = {
  total: number;
  inserted: number;
  updated: number;
  expired: number;
  failed: number;
  errors: SyncError[];
};

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getUTCDate();

  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);

  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();

  result.setUTCDate(Math.min(day, lastDay));

  return result;
}

async function findExistingJob(
  supabase: ReturnType<typeof createAdminClient>,
  job: ExternalJobInput,
) {
  if (job.source_job_id) {
    const { data, error } = await supabase
      .from("jobs")
      .select("id, first_seen_at, original_published_at, published_at")
      .eq("source_type", "external")
      .eq("source_name", job.source_name)
      .eq("source_job_id", job.source_job_id)
      .maybeSingle();

    if (error) throw error;
    if (data) return data;
  }

  const { data, error } = await supabase
    .from("jobs")
    .select("id, first_seen_at, original_published_at, published_at")
    .eq("source_type", "external")
    .eq("source_name", job.source_name)
    .eq("source_url", job.source_url)
    .maybeSingle();

  if (error) throw error;

  return data;
}

function buildJobPayload(
  job: ExternalJobInput,
  existing: {
    first_seen_at: string;
    original_published_at: string | null;
    published_at: string | null;
  } | null,
) {
  const now = new Date();

  const firstSeenAt = existing?.first_seen_at ?? now.toISOString();

  const originalPublishedAt =
    job.original_published_at ?? existing?.original_published_at ?? null;

  const expirationBase = originalPublishedAt
    ? new Date(originalPublishedAt)
    : new Date(firstSeenAt);

  const expiresAt = addMonths(expirationBase, 5);
  const isExpired = expiresAt.getTime() <= now.getTime();

  return {
    employer_id: null,

    title: job.title,
    description: job.description,
    requirements: job.requirements,
    responsibilities: job.responsibilities,
    skills: job.skills,

    location: job.location,
    workplace_type: job.workplace_type,
    employment_type: job.employment_type,
    experience_level: job.experience_level,

    salary_min: job.salary_min,
    salary_max: job.salary_max,
    salary_currency: job.salary_currency,
    salary_period: job.salary_period,

    status: isExpired ? "closed" : "published",
    published_at:
      originalPublishedAt ?? existing?.published_at ?? now.toISOString(),

    source_type: "external",
    source_name: job.source_name,
    source_job_id: job.source_job_id,
    source_url: job.source_url,

    original_published_at: originalPublishedAt,
    first_seen_at: firstSeenAt,
    last_checked_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
    external_status: isExpired ? "expired" : "active",

    external_company_name: job.company_name,
    external_company_website_url: job.company_website_url,
    external_company_logo_url: job.company_logo_url,
    external_company_industry: job.company_industry,
    external_company_location: job.company_location,
  };
}

export async function syncExternalJobs(
  incomingJobs: ExternalJobInput[],
): Promise<SyncResult> {
  const supabase = createAdminClient();

  const result: SyncResult = {
    total: incomingJobs.length,
    inserted: 0,
    updated: 0,
    expired: 0,
    failed: 0,
    errors: [],
  };

  // Normalize each job independently.
  const normalizedJobs: ExternalJobInput[] = [];

  for (const job of incomingJobs) {
    try {
      normalizedJobs.push(normalizeExternalJob(job));
    } catch (error) {
      result.failed++;

      result.errors.push({
        source: job.source_name || "unknown",
        url: job.source_url || "",
        message:
          error instanceof Error ? error.message : "Normalization failed",
      });
    }
  }

  // Remove duplicates within this batch.
  const uniqueJobs = deduplicateExternalJobs(normalizedJobs);

  // Insert or update each job independently.
  for (const job of uniqueJobs) {
    try {
      const existing = await findExistingJob(supabase, job);
      const payload = buildJobPayload(job, existing);

      if (existing) {
        const { error } = await supabase
          .from("jobs")
          .update(payload)
          .eq("id", existing.id);

        if (error) throw error;

        result.updated++;
      } else {
        const { error } = await supabase.from("jobs").insert(payload);

        if (error) throw error;

        result.inserted++;
      }

      if (payload.external_status === "expired") {
        result.expired++;
      }
    } catch (error) {
      result.failed++;

      result.errors.push({
        source: job.source_name,
        url: job.source_url,
        message:
          error instanceof Error
            ? error.message
            : "Unknown synchronization error",
      });
    }
  }

  return result;
}
