import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getCandidateProfile } from "@/lib/ai/get-candidate-profile";
import { runJobMatcher } from "@/lib/ai/agents/job-matcher";
import { trackRun } from "@/lib/ai/log";

const RequestSchema = z.object({
  locale: z.enum(["fa", "en"]).default("fa"),
  preferences: z.string().max(500).optional(),
});

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60_000;

export async function POST(request: Request) {
  try {
    // 1. Authenticate the user.
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }

    // 2. Verify the exact user role.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "PROFILE_NOT_FOUND" }, { status: 404 });
    }

    if (profile.role !== "seeker") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    // 3. Validate request data.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
    }

    const parsed = RequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
    }

    // 4. Check the user's recent executions.
    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();

    const { count, error: countError } = await supabase
      .from("agent_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("agent", "job_matcher")
      .gte("created_at", since);

    if (countError) {
      console.error("Job Matcher rate-limit check failed:", countError.message);

      return NextResponse.json(
        { error: "RATE_LIMIT_CHECK_FAILED" },
        { status: 500 },
      );
    }

    if ((count ?? 0) >= RATE_LIMIT) {
      return NextResponse.json(
        { error: "RATE_LIMIT_EXCEEDED" },
        {
          status: 429,
          headers: { "Retry-After": "60" },
        },
      );
    }

    // 5. Load the authenticated user's actual candidate profile.
    const candidateProfile = await getCandidateProfile();

    // 6. Run the agent and save safe execution metadata.
    const result = await trackRun(
      {
        userId: user.id,
        agent: "job_matcher",
        input: {
          locale: parsed.data.locale,
          skillsCount: candidateProfile.skills.length,
          hasPreferences: Boolean(parsed.data.preferences),
        },
      },
      async () => {
        const data = await runJobMatcher({
          supabase,
          profile: candidateProfile,
          preferences: parsed.data.preferences,
          locale: parsed.data.locale,
        });

        return {
          data,
          tokens: data.tokens,
          summary: {
            matchCount: data.matches.length,
            jobIds: data.matches.map((match) => match.jobId),
            steps: data.steps,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "SEEKER_PROFILE_NOT_FOUND"
    ) {
      return NextResponse.json(
        { error: "SEEKER_PROFILE_NOT_FOUND" },
        { status: 404 },
      );
    }

    console.error("Job Matcher API failed:", error);
    console.error(
      "Error details:",
      JSON.stringify(error, Object.getOwnPropertyNames(error as object), 2),
    );

    return NextResponse.json({ error: "JOB_MATCHER_FAILED" }, { status: 500 });
  }
}
