import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAgent } from "@/lib/ai/authorize-agent";
import { evaluateCandidate } from "@/lib/ai/agents/recruitment";
import { trackRun } from "@/lib/ai/log";
import { ParsedResume } from "@/lib/ai/schemas";

export const maxDuration = 60;

const RequestSchema = z.object({
  applicationId: z.string().uuid(),
  locale: z.enum(["fa", "en"]),
});

export async function POST(request: Request) {
  const auth = await authorizeAgent({
    role: "employer",
    agent: "candidate_evaluator",
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const input = RequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const { data: application, error: applicationError } = await auth.supabase
    .from("applications")
    .select("id, job_id, resume_parsed")
    .eq("id", input.data.applicationId)
    .maybeSingle();

  if (applicationError) {
    console.error("Candidate Evaluator application read failed:", applicationError.message);
    return NextResponse.json(
      { error: "APPLICATION_READ_FAILED" },
      { status: 500 },
    );
  }
  if (!application) {
    return NextResponse.json({ error: "APPLICATION_NOT_FOUND" }, { status: 404 });
  }

  const { data: job, error: jobError } = await auth.supabase
    .from("jobs")
    .select("id, title, description, requirements, responsibilities, skills")
    .eq("id", application.job_id)
    .eq("employer_id", auth.user.id)
    .maybeSingle();

  if (jobError) {
    console.error("Candidate Evaluator job read failed:", jobError.message);
    return NextResponse.json({ error: "JOB_READ_FAILED" }, { status: 500 });
  }
  if (!job) {
    return NextResponse.json({ error: "APPLICATION_NOT_FOUND" }, { status: 404 });
  }

  const resume = ParsedResume.safeParse(application.resume_parsed);
  if (!resume.success) {
    return NextResponse.json({ error: "RESUME_NOT_FOUND" }, { status: 422 });
  }

  const jobText = [
    job.title,
    job.description,
    ...(job.requirements ?? []),
    ...(job.responsibilities ?? []),
    ...(job.skills ?? []),
  ].join("\n");

  try {
    const data = await trackRun(
      {
        userId: auth.user.id,
        agent: "candidate_evaluator",
        input: { applicationId: application.id, jobId: job.id, locale: input.data.locale },
      },
      async () => {
        const result = await evaluateCandidate({
          jobText,
          resume: resume.data,
          locale: input.data.locale,
        });
        return {
          data: result,
          tokens: result.tokens,
          summary: {
            strengths: result.strengths.length,
            gaps: result.gaps.length,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(
      "Candidate Evaluator failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "CANDIDATE_EVALUATOR_FAILED" },
      { status: 500 },
    );
  }
}
