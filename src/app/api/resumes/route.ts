import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

import { createClient } from "@/lib/supabase/server";
import { trackRun } from "@/lib/ai/log";
import { parseResumeText } from "@/lib/ai/parse-resume";
import { ParsedResume } from "@/lib/ai/schemas";
import { normalizePdfText } from "@/lib/ai/pdf-text";
export const maxDuration = 60;

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB (same limit as the database and the bucket)
const MAX_RESUMES = 5; // per seeker
const MAX_TEXT_CHARS = 20_000; // what we send to the model
const MIN_TEXT_CHARS = 50; // below this the PDF is probably a scan (image only)
const RATE_LIMIT = 5; // uploads...
const RATE_WINDOW_MS = 10 * 60_000; // ...per 10 minutes

const json = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// ---------------------------------------------------------------------------
// GET /api/resumes  -> list my resumes (RLS returns only my own rows)
// ---------------------------------------------------------------------------
export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return json("UNAUTHENTICATED", 401);

  const { data, error } = await supabase
    .from("resumes")
    .select("id, file_name, file_size, status, created_at")
    .order("created_at", { ascending: false });

  if (error) return json("RESUMES_FETCH_FAILED", 500);

  return NextResponse.json({ success: true, data });
}

// ---------------------------------------------------------------------------
// POST /api/resumes  (multipart form, field name: "file")
// 1) check user + file  2) read PDF text  3) store file + row  4) AI parse
// ---------------------------------------------------------------------------
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. Who is calling? (never trust the browser for this)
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

    // 2. Check the file itself
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");

    if (!(file instanceof File)) return json("INVALID_FILE", 400);
    if (file.size > MAX_BYTES) return json("FILE_TOO_LARGE", 413);
    if (file.type !== "application/pdf") return json("INVALID_FILE", 400);

    const bytes = new Uint8Array(await file.arrayBuffer());

    // The browser-sent type can be faked, so also check the real PDF signature.
    const signature = String.fromCharCode(...bytes.slice(0, 5));
    if (signature !== "%PDF-") return json("INVALID_FILE", 400);

    // 3. Limits: max resumes and rate limit
    const { count: resumeCount } = await supabase
      .from("resumes")
      .select("id", { count: "exact", head: true });
    if ((resumeCount ?? 0) >= MAX_RESUMES) return json("RESUME_LIMIT", 409);

    const since = new Date(Date.now() - RATE_WINDOW_MS).toISOString();
    const { count: recentRuns } = await supabase
      .from("agent_runs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("agent", "resume_parser")
      .gte("created_at", since);
    if ((recentRuns ?? 0) >= RATE_LIMIT)
      return json("RATE_LIMIT_EXCEEDED", 429);

    // 4. Read the text out of the PDF (nothing is stored if this fails)
    let text = "";
    try {
      const pdf = await getDocumentProxy(bytes);
      const result = await extractText(pdf, { mergePages: true });
      text = (result.text ?? "").trim();
    } catch {
      return json("UNREADABLE_PDF", 422);
    }
    if (text.length < MIN_TEXT_CHARS) return json("UNREADABLE_PDF", 422);
    text = normalizePdfText(text);
    // Only English resumes are supported for now: reject Persian ones clearly and early.
    const persianLetters = (
      text.match(/[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/g) ?? []
    ).length;
    const latinLetters = (text.match(/[A-Za-z]/g) ?? []).length;
    if (persianLetters > latinLetters) return json("UNSUPPORTED_LANGUAGE", 422);
    text = text.slice(0, MAX_TEXT_CHARS);
    // 5. Store the file (private bucket) and the database row
    const resumeId = crypto.randomUUID();
    const path = `${user.id}/${resumeId}.pdf`; // first folder = user id (storage policy)

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(path, bytes, { contentType: "application/pdf", upsert: false });
    if (uploadError) return json("UPLOAD_FAILED", 500);

    const { error: insertError } = await supabase.from("resumes").insert({
      id: resumeId,
      seeker_id: user.id,
      file_name: file.name.slice(0, 200) || "resume.pdf",
      file_path: path,
      file_size: file.size,
      mime_type: "application/pdf",
      status: "uploaded",
    });

    if (insertError) {
      // Do not leave an orphan file behind.
      console.error(
        "Resume insert failed:",
        insertError.code,
        insertError.message,
      );
      await supabase.storage.from("resumes").remove([path]);
      return json("SAVE_FAILED", 500);
    }

    // 6. AI parse (the existing parser; it never invents data and uses null when unknown)
    try {
      const parsed = await trackRun(
        {
          userId: user.id,
          agent: "resume_parser",
          // Metadata only: never log resume text.
          input: { fileSize: file.size, textLength: text.length },
        },
        async () => {
          const { resume, tokens } = await parseResumeText(text);
          const checked = ParsedResume.parse(resume); // validate the AI output again
          return {
            data: checked,
            tokens,
            summary: {
              skills: checked.skills.length,
              experience: checked.experience.length,
            },
          };
        },
      );

      await supabase
        .from("resumes")
        .update({ parsed, status: "parsed" })
        .eq("id", resumeId);

      return NextResponse.json({
        success: true,
        data: { id: resumeId, parsed },
      });
    } catch (error) {
      console.error(
        "Resume parse failed:",
        error instanceof Error ? error.message : "unknown error",
      );

      await supabase
        .from("resumes")
        .update({ status: "failed" })
        .eq("id", resumeId);

      // The file is saved, only the AI step failed: the UI can offer a retry.
      return NextResponse.json(
        { error: "PARSE_FAILED", id: resumeId },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error(
      "Resume upload failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return json("RESUME_UPLOAD_FAILED", 500);
  }
}
