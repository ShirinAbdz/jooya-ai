import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAgent } from "@/lib/ai/authorize-agent";
import { coachApplication } from "@/lib/ai/agents/recruitment";
import { trackRun } from "@/lib/ai/log";
import { ParsedResume } from "@/lib/ai/schemas";

export const maxDuration = 60;

const RequestSchema = z.object({
  resumeId: z.string().uuid(),
  jobText: z.string().trim().min(50).max(15000),
  locale: z.enum(["fa", "en"]),
});

export async function POST(request: Request) {
  const auth = await authorizeAgent({
    role: "seeker",
    agent: "application_coach",
    limit: 5,
    windowMs: 60_000,
  });
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const input = RequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const { data: row, error } = await auth.supabase
    .from("resumes")
    .select("status, parsed")
    .eq("id", input.data.resumeId)
    .maybeSingle();

  if (error) {
    console.error("Application Coach resume read failed:", error.message);
    return NextResponse.json({ error: "RESUME_READ_FAILED" }, { status: 500 });
  }
  if (!row || row.status !== "parsed") {
    return NextResponse.json({ error: "RESUME_NOT_FOUND" }, { status: 404 });
  }

  const resume = ParsedResume.safeParse(row.parsed);
  if (!resume.success) {
    return NextResponse.json({ error: "RESUME_INVALID" }, { status: 422 });
  }

  try {
    const data = await trackRun(
      {
        userId: auth.user.id,
        agent: "application_coach",
        input: {
          resumeId: input.data.resumeId,
          jobTextLength: input.data.jobText.length,
          locale: input.data.locale,
        },
      },
      async () => {
        const result = await coachApplication({
          resume: resume.data,
          jobText: input.data.jobText,
          locale: input.data.locale,
        });
        return {
          data: result,
          tokens: result.tokens,
          summary: {
            interviewQuestions: result.interviewQuestions.length,
            talkingPoints: result.talkingPoints.length,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(
      "Application Coach failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "APPLICATION_COACH_FAILED" },
      { status: 500 },
    );
  }
}
