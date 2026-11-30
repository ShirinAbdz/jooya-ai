import type { JobSourceAdapter } from "../types";

export const jobSourceAdapters: JobSourceAdapter[] = [];

export async function fetchAllExternalJobs() {
  const results = await Promise.allSettled(
    jobSourceAdapters.map((adapter) => adapter.fetchJobs()),
  );

  return results.map((result, index) => {
    const adapter = jobSourceAdapters[index];

    if (result.status === "fulfilled") {
      return {
        source: adapter.sourceName,
        jobs: result.value,
        fetchedAt: new Date().toISOString(),
      };
    }

    return {
      source: adapter.sourceName,
      jobs: [],
      fetchedAt: new Date().toISOString(),
      error:
        result.reason instanceof Error
          ? result.reason.message
          : "Unknown source error",
    };
  });
}
