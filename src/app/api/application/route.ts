import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ParsedResume } from "@/lib/ai/schemas";

const RequestSchema = z.object({
  jobId: z.string().uuid(),
  coverLetter: z.string().trim().max(5000).optional(),
  resumeId: z.string().uuid().optional(),
});

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// POST /api/application
// Applies to a direct Jooya job. If a resume is chosen, a COPY of it is stored with
// the application (private bucket) so the employer sees exactly what was sent.
// RLS still protects everything: the application insert policy is unchanged.
export async function POST(request: Request) {
  const supabase = await createClient();
  let copiedPath: string | null = null;

  try {
    // 1. Who is calling? Only seekers.
    const user = await getCurrentUser();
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

    // 3. The job must exist and be a direct Jooya job (external jobs are applied elsewhere).
    const { data: job, error: jobError } = await supabase
      .from("public_jobs")
      .select("id, source_type")
      .eq("id", input.data.jobId)
      .maybeSingle();

    if (jobError) return json("APPLICATION_FAILED", 500);
    if (!job) return json("JOB_NOT_FOUND", 404);
    if (job.source_type !== "direct") return json("EXTERNAL_JOB", 400);

    // 4. One application per job (checked early so we do not copy files for nothing).
    const { data: existing } = await supabase
      .from("applications")
      .select("id")
      .eq("job_id", input.data.jobId)
      .eq("seeker_id", user.id)
      .maybeSingle();
    if (existing) return json("ALREADY_APPLIED", 409);

    const applicationId = crypto.randomUUID();
    let resumeFields: {
      resume_path: string;
      resume_name: string;
      resume_parsed: ParsedResume;
    } | null = null;

    // 5. Optional resume: validate it, then copy the PDF into the application bucket.
    if (input.data.resumeId) {
      const { data: row, error: resumeError } = await supabase
        .from("resumes")
        .select("file_path, file_name, status, parsed")
        .eq("id", input.data.resumeId)
        .maybeSingle();

      if (resumeError) return json("APPLICATION_FAILED", 500);
      // Not found, someone else's (RLS hides it) or not analyzed yet.
      if (!row || row.status !== "parsed") return json("RESUME_NOT_FOUND", 404);

      const parsed = ParsedResume.safeParse(row.parsed);
      if (!parsed.success) return json("RESUME_INVALID", 422);

      const { data: file, error: downloadError } = await supabase.storage
        .from("resumes")
        .download(row.file_path);
      if (downloadError || !file) return json("APPLICATION_FAILED", 500);

      const path = `${user.id}/${applicationId}.pdf`; // first folder = applicant id

      const { error: uploadError } = await supabase.storage
        .from("application-resumes")
        .upload(path, new Uint8Array(await file.arrayBuffer()), {
          contentType: "application/pdf",
          upsert: false,
        });
      if (uploadError) return json("APPLICATION_FAILED", 500);

      copiedPath = path;
      resumeFields = {
        resume_path: path,
        resume_name: row.file_name,
        resume_parsed: parsed.data,
      };
    }

    // 6. Insert the application (RLS: own seeker id, published direct job).
    const { error: insertError } = await supabase.from("applications").insert({
      id: applicationId,
      job_id: input.data.jobId,
      seeker_id: user.id,
      cover_letter: input.data.coverLetter || null,
      status: "pending",
      ...(resumeFields ?? {}),
    });

    if (insertError) {
      // Do not leave an orphan copy behind.
      if (copiedPath) {
        await supabase.storage.from("application-resumes").remove([copiedPath]);
      }

      if (insertError.code === "23505") return json("ALREADY_APPLIED", 409);
      if (insertError.code === "42501") return json("NOT_ALLOWED", 403);

      console.error("Application insert failed:", insertError.code, insertError.message);
      return json("APPLICATION_FAILED", 500);
    }

    return NextResponse.json({ success: true, data: { id: applicationId } });
  } catch (error) {
    if (copiedPath) {
      await supabase.storage.from("application-resumes").remove([copiedPath]);
    }

    console.error(
      "Application failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return json("APPLICATION_FAILED", 500);
  }
}
