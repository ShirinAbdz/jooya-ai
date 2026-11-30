import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { startTailor } from "@/lib/ai/agents/resume-tailor";
import { ParsedResume } from "@/lib/ai/schemas";
import { resumeToText } from "@/lib/ai/text";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  resumeId: z.string().uuid(),
  jobText: z.string().trim().min(50).max(15000),
  locale: z.enum(["fa", "en"]).default("fa"),
});

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60_000;

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// POST /api/ai/resume-tailor/start
// Phase 1: analyze the job post, find the skills missing from the resume, and
// create the questions we must ask the user. Nothing is rewritten yet.
export async function POST(request: Request) {
  try {
    // 1. Who is calling? Only seekers.
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return json("UNAUTHENTICATED", 401);

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "seeker") return json("FORBIDDEN", 403);

    // 2. Validate the request.
    const body = await request.json().catch(() => null);
    const input = RequestSchema.safeParse(body);
    if (!input.success) return json("INVALID_REQUEST", 400);

    // 3. Rate limit.
    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count } = await supabase
      .from("agent_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("agent", "resume_tailor_start")
      .gte("created_at", since);
    if ((count ?? 0) >= RATE_LIMIT) return json("RATE_LIMIT_EXCEEDED", 429);

    // 4. Load the resume (RLS hides other people's resumes).
    const { data: row, error: resumeError } = await supabase
      .from("resumes")
      .select("status, parsed")
      .eq("id", input.data.resumeId)
      .maybeSingle();

    if (resumeError) {
      console.error("Resume read failed:", resumeError.code, resumeError.message);
      return json("RESUME_TAILOR_FAILED", 500);
    }
    if (!row || row.status !== "parsed") return json("RESUME_NOT_FOUND", 404);

    const resume = ParsedResume.safeParse(row.parsed);
    if (!resume.success) return json("RESUME_INVALID", 422);

    // 5. Run phase 1; log metadata only (never resume or job text).
    const result = await trackRun(
      {
        userId: user.id,
        agent: "resume_tailor_start",
        input: {
          resumeId: input.data.resumeId,
          jobTextLength: input.data.jobText.length,
        },
      },
      async () => {
        const data = await startTailor({
          supabase,
          userId: user.id,
          locale: input.data.locale,
          resume: resume.data,
          jobText: input.data.jobText,
        });

        return {
          // resumeText lets the UI apply the accepted changes and show the result.
          data: { ...data, resumeText: resumeToText(resume.data) },
          tokens: data.tokens,
          summary: { runId: data.runId, questions: data.questions.length },
        };
      },
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error(
      "Resume Tailor start failed:",
      error instanceof Error ? error.message : "unknown error",
    );

    return NextResponse.json(
      {
        error: "RESUME_TAILOR_FAILED",
        // Only while developing: show the reason to speed up debugging.
        ...(process.env.NODE_ENV !== "production" && {
          detail: error instanceof Error ? error.message : "unknown",
        }),
      },
      { status: 500 },
    );
  }
}
