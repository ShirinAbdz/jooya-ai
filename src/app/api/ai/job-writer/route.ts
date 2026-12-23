import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAgent } from "@/lib/ai/authorize-agent";
import { writeJobDraft } from "@/lib/ai/agents/recruitment";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  prompt: z.string().trim().min(30).max(8000),
  locale: z.enum(["fa", "en"]),
});

export async function POST(request: Request) {
  const auth = await authorizeAgent({
    role: "employer",
    agent: "job_writer",
    limit: 5,
    windowMs: 60_000,
  });
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const input = RequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    const data = await trackRun(
      {
        userId: auth.user.id,
        agent: "job_writer",
        input: { promptLength: input.data.prompt.length, locale: input.data.locale },
      },
      async () => {
        const result = await writeJobDraft(input.data);
        return {
          data: result,
          tokens: result.tokens,
          summary: {
            requirements: result.requirements.length,
            responsibilities: result.responsibilities.length,
            skills: result.skills.length,
          },
        };
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(
      "Job Writer failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "JOB_WRITER_FAILED" }, { status: 500 });
  }
}
