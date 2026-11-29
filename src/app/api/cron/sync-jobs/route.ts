import { NextResponse } from "next/server";

import { fetchAllExternalJobs } from "@/lib/jobs/aggregator/sources";
import { syncExternalJobs } from "@/lib/jobs/aggregator/sync-jobs";

// export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: "Cron secret is not configured" },
      { status: 500 },
    );
  }

  const authorization = request.headers.get("authorization");

  if (authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sourceResults = await fetchAllExternalJobs();

    const successfulSources = sourceResults.filter((result) => !result.error);

    const failedSources = sourceResults.filter((result) => result.error);

    const incomingJobs = successfulSources.flatMap((result) => result.jobs);

    const syncResult = await syncExternalJobs(incomingJobs);

    return NextResponse.json({
      success: failedSources.length === 0 && syncResult.failed === 0,
      sources: {
        total: sourceResults.length,
        successful: successfulSources.length,
        failed: failedSources.length,
      },
      sync: syncResult,
      sourceErrors: failedSources.map((result) => ({
        source: result.source,
        error: result.error,
      })),
      completedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Job synchronization failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown synchronization error",
      },
      { status: 500 },
    );
  }
}
