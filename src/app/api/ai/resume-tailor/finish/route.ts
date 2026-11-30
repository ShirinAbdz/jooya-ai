import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { finishTailor } from "@/lib/ai/agents/resume-tailor";
import { Answer } from "@/lib/ai/schemas";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  runId: z.string().uuid(),
  answers: z.array(Answer).max(10),
});

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60_000;

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// POST /api/ai/resume-tailor/finish
// Phase 2: rewrite ONLY from the resume + the user's confirmed answers, then a
// separate verifier checks every change. Unsupported changes are rejected.
export async function POST(request: Request) {
  try {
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

    const body = await request.json().catch(() => null);
    const input = RequestSchema.safeParse(body);
    if (!input.success) return json("INVALID_REQUEST", 400);

    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count } = await supabase
      .from("agent_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("agent", "resume_tailor_finish")
      .gte("created_at", since);
    if ((count ?? 0) >= RATE_LIMIT) return json("RATE_LIMIT_EXCEEDED", 429);

    const result = await trackRun(
      {
        userId: user.id,
        agent: "resume_tailor_finish",
        input: { runId: input.data.runId, answers: input.data.answers.length },
      },
      async () => {
        // RLS: finishTailor can only read this user's own run.
        const data = await finishTailor({
          supabase,
          runId: input.data.runId,
          answers: input.data.answers,
        });

        return {
          data,
          tokens: data.tokens,
          summary: {
            changes: data.changes.length,
            rejected: data.rejected.length,
            scoreBefore: data.scoreBefore,
            scoreAfter: data.scoreAfter,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";

    if (message === "run_not_found") return json("RUN_NOT_FOUND", 404);
    if (message === "run_already_finished") return json("RUN_ALREADY_FINISHED", 409);

    console.error("Resume Tailor finish failed:", message);

    return NextResponse.json(
      {
        error: "RESUME_TAILOR_FAILED",
        ...(process.env.NODE_ENV !== "production" && { detail: message }),
      },
      { status: 500 },
    );
  }
}
