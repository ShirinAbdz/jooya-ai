import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";

type Context = { params: Promise<{ id: string }> };

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// GET /api/application/:id/resume -> a short-lived download link (60 seconds).
// Allowed for the applicant and for the employer of that job only:
// the application row (RLS) and the storage file (storage policy) are both checked.
export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) return json("INVALID_ID", 400);

  const user = await getCurrentUser();
  if (!user) return json("UNAUTHENTICATED", 401);

  const supabase = await createClient();

  // RLS: returns the row only if it is mine or it belongs to one of my jobs.
  const { data: application, error } = await supabase
    .from("applications")
    .select("resume_path, resume_name")
    .eq("id", id)
    .maybeSingle();

  if (error) return json("RESUME_LINK_FAILED", 500);
  if (!application?.resume_path) return json("NOT_FOUND", 404);

  const { data, error: signError } = await supabase.storage
    .from("application-resumes")
    .createSignedUrl(application.resume_path, 60, {
      download: application.resume_name ?? true,
    });

  if (signError || !data) return json("RESUME_LINK_FAILED", 500);

  return NextResponse.json({ success: true, data: { url: data.signedUrl } });
}
