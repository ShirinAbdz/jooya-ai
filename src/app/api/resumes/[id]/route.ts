import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// DELETE /api/resumes/:id  -> remove the file from the private bucket, then the row.
// RLS guarantees a seeker can only see/delete their own resume.
export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) return json("INVALID_ID", 400);

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return json("UNAUTHENTICATED", 401);

  // Not found OR not mine -> RLS returns nothing -> 404.
  const { data: row, error: readError } = await supabase
    .from("resumes")
    .select("file_path")
    .eq("id", id)
    .maybeSingle();

  if (readError) return json("RESUME_DELETE_FAILED", 500);
  if (readError)
    console.error("Resume read failed:", readError.code, readError.message);
  if (!row) return json("NOT_FOUND", 404);

  // Delete the file first; if the row delete fails we can still retry later.
  const { error: storageError } = await supabase.storage
    .from("resumes")
    .remove([row.file_path]);
  if (storageError) return json("RESUME_DELETE_FAILED", 500);

  const { error: deleteError } = await supabase
    .from("resumes")
    .delete()
    .eq("id", id);
  if (deleteError) return json("RESUME_DELETE_FAILED", 500);

  return NextResponse.json({ success: true });
}
