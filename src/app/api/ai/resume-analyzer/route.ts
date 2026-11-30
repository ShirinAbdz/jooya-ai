import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { runResumeAnalyzer } from "@/lib/ai/agents/resume-analyzer";
import { ParsedResume } from "@/lib/ai/schemas";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  resumeId: z.string().uuid(),
  locale: z.enum(["fa", "en"]).default("fa"),
});

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60_000;

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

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

    // 3. Rate limit (same idea as the other agents).
    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count } = await supabase
      .from("agent_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("agent", "resume_analyzer")
      .gte("created_at", since);
    if ((count ?? 0) >= RATE_LIMIT) return json("RATE_LIMIT_EXCEEDED", 429);

    // 4. Load the resume. RLS hides other people's resumes -> 404.
    const { data: row, error: resumeError } = await supabase
      .from("resumes")
      .select("status, parsed")
      .eq("id", input.data.resumeId)
      .maybeSingle();

    if (resumeError) {
      console.error("Resume read failed:", resumeError.code, resumeError.message);
      return json("RESUME_ANALYZER_FAILED", 500);
    }
    if (!row || row.status !== "parsed") return json("RESUME_NOT_FOUND", 404);

    const resume = ParsedResume.safeParse(row.parsed);
    if (!resume.success) return json("RESUME_INVALID", 422);

    // 5. Run the agent; log metadata only (never resume text).
    const result = await trackRun(
      {
        userId: user.id,
        agent: "resume_analyzer",
        input: { resumeId: input.data.resumeId, locale: input.data.locale },
      },
      async () => {
        const data = await runResumeAnalyzer({
          resume: resume.data,
          locale: input.data.locale,
        });

        return {
          data,
          tokens: data.tokens,
          summary: {
            strengths: data.strengths.length,
            improvements: data.improvements.length,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error(
      "Resume Analyzer API failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      {
        error: "RESUME_ANALYZER_FAILED",
        // Only while developing: show the reason to speed up debugging.
        ...(process.env.NODE_ENV !== "production" && {
          detail: error instanceof Error ? error.message : "unknown",
        }),
      },
      { status: 500 },
    );
  }
}
