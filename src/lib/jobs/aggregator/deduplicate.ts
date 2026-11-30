import type { ExternalJobInput } from "./types";

function normalizeIdentity(value: string): string {
  try {
    const url = new URL(value);
    url.hash = "";
    url.search = "";
    url.pathname = url.pathname.replace(/\/+$/, "");

    return url.toString().toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

function getJobIdentity(job: ExternalJobInput): string {
  const source = job.source_name.trim().toLowerCase();

  if (job.source_job_id?.trim()) {
    return `${source}:id:${job.source_job_id.trim().toLowerCase()}`;
  }

  return `${source}:url:${normalizeIdentity(job.source_url)}`;
}

export function deduplicateExternalJobs(
  jobs: ExternalJobInput[],
): ExternalJobInput[] {
  const uniqueJobs = new Map<string, ExternalJobInput>();

  for (const job of jobs) {
    const identity = getJobIdentity(job);

    if (!uniqueJobs.has(identity)) {
      uniqueJobs.set(identity, job);
    }
  }

  return Array.from(uniqueJobs.values());
}
