import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getCandidateProfile } from "@/lib/ai/get-candidate-profile";
import { runJobMatcher } from "@/lib/ai/agents/job-matcher";
import { mergeResumeIntoProfile } from "@/lib/ai/merge-resume";
import { ParsedResume } from "@/lib/ai/schemas";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  locale: z.enum(["fa", "en"]).default("fa"),
  preferences: z.string().max(500).optional(),
  // Optional: use one of the seeker's own parsed resumes (RLS blocks others').
  resumeId: z.string().uuid().optional(),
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
    let candidateProfile = await getCandidateProfile();

    // 5b. If the seeker chose a resume, add its (validated) data to the profile.
    if (parsed.data.resumeId) {
      const { data: resumeRow, error: resumeError } = await supabase
        .from("resumes")
        .select("status, parsed")
        .eq("id", parsed.data.resumeId)
        .maybeSingle();

      if (resumeError) {
        return NextResponse.json(
          {
            error: "JOB_MATCHER_FAILED",
            ...(process.env.NODE_ENV !== "production" && {
              detail: `${resumeError.code}: ${resumeError.message}`,
            }),
          },
          { status: 500 },
        );
      }

      // Not found, someone else's (RLS hides it) or not analyzed yet.
      if (!resumeRow || resumeRow.status !== "parsed") {
        return NextResponse.json(
          { error: "RESUME_NOT_FOUND" },
          { status: 404 },
        );
      }

      const resume = ParsedResume.safeParse(resumeRow.parsed);

      if (!resume.success) {
        return NextResponse.json({ error: "RESUME_INVALID" }, { status: 422 });
      }

      candidateProfile = mergeResumeIntoProfile(candidateProfile, resume.data);
    }

    // 6. Run the agent and save safe execution metadata.
    const result = await trackRun(
      {
        userId: user.id,
        agent: "job_matcher",
        input: {
          locale: parsed.data.locale,
          skillsCount: candidateProfile.skills.length,
          hasPreferences: Boolean(parsed.data.preferences),
          usedResume: Boolean(parsed.data.resumeId),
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

    // Log only the message (not the whole error object).
    console.error(
      "Job Matcher API failed:",
      error instanceof Error ? error.message : "unknown error",
    );

    return NextResponse.json(
      {
        error: "JOB_MATCHER_FAILED",
        ...(process.env.NODE_ENV !== "production" && {
          detail: error instanceof Error ? error.message : "unknown",
        }),
      },
      { status: 500 },
    );  }
}
