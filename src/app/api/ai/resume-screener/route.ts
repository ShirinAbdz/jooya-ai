import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAgent } from "@/lib/ai/authorize-agent";
import { screenResumes } from "@/lib/ai/agents/resume-screener";
import { candidateResumeText } from "@/lib/ai/agents/recruitment";
import { trackRun } from "@/lib/ai/log";
import { ParsedResume } from "@/lib/ai/schemas";

export const maxDuration = 60;

const RequestSchema = z.object({
  jobId: z.string().uuid(),
  locale: z.enum(["fa", "en"]),
});

export async function POST(request: Request) {
  const auth = await authorizeAgent({
    role: "employer",
    agent: "resume_screener",
    limit: 3,
    windowMs: 10 * 60_000,
  });
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const input = RequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const { data: job, error: jobError } = await auth.supabase
    .from("jobs")
    .select("id, title, description, requirements, responsibilities, skills")
    .eq("id", input.data.jobId)
    .eq("employer_id", auth.user.id)
    .maybeSingle();

  if (jobError) {
    console.error("Resume Screener job read failed:", jobError.message);
    return NextResponse.json({ error: "JOB_READ_FAILED" }, { status: 500 });
  }
  if (!job) {
    return NextResponse.json({ error: "JOB_NOT_FOUND" }, { status: 404 });
  }

  const { data: applications, error: applicationsError } = await auth.supabase
    .from("applications")
    .select("id, resume_parsed")
    .eq("job_id", job.id)
    .not("resume_parsed", "is", null)
    .order("created_at", { ascending: false })
    .limit(15);

  if (applicationsError) {
    console.error("Resume Screener applications read failed:", applicationsError.message);
    return NextResponse.json(
      { error: "APPLICATIONS_READ_FAILED" },
      { status: 500 },
    );
  }

  const resumes = (applications ?? []).flatMap((application, index) => {
    const parsed = ParsedResume.safeParse(application.resume_parsed);
    if (!parsed.success) return [];
    return [
      {
        id: application.id,
        name: input.data.locale === "fa"
          ? `متقاضی ${index + 1}`
          : `Applicant ${index + 1}`,
        text: candidateResumeText(parsed.data).slice(0, 12000),
      },
    ];
  });

  if (resumes.length === 0) {
    return NextResponse.json(
      { error: "NO_APPLICANT_RESUMES" },
      { status: 422 },
    );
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
        agent: "resume_screener",
        input: { jobId: job.id, resumeCount: resumes.length, locale: input.data.locale },
      },
      async () => {
        const applicantNumbers = new Map(
          resumes.map((resume, index) => [resume.id, index + 1]),
        );
        const result = await screenResumes({
          jobText,
          resumes,
          locale: input.data.locale,
        });
        return {
          data: {
            rubric: result.rubric,
            ranked: result.ranked.map((candidate, index) => ({
              applicantNumber:
                applicantNumbers.get(candidate.id) ?? index + 1,
              total: candidate.total,
              criteria: candidate.criteria,
              summary: candidate.summary,
              concerns: candidate.concerns,
            })),
            applicantCount: resumes.length,
            note: result.note,
          },
          tokens: result.tokens,
          summary: {
            applicantCount: resumes.length,
            rankedCount: result.ranked.length,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(
      "Resume Screener failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "RESUME_SCREENER_FAILED" },
      { status: 500 },
    );
  }
}
