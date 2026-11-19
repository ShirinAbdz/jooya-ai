import { generateText, Output } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { model } from "./model";
import { ParsedResume } from "./schemas";

// Workflow (fixed steps): resume text -> structured JSON
export async function parseResumeText(text: string) {
  const r = await generateText({
    model: model(),
    system:
      "Extract the resume into the given structure. Copy facts exactly as written. " +
      "Never add skills, employers, dates or numbers that are not in the text. Use null when unknown.",
    prompt: text,
    output: Output.object({ schema: ParsedResume }),
    maxOutputTokens: 3000,
  });
  return { resume: r.output, tokens: r.totalUsage?.totalTokens ?? 0 };
}

// Use a saved resume (RLS guarantees it belongs to the user) or parse pasted text
export async function resolveResume(
  supabase: SupabaseClient,
  input: { resumeId?: string; resumeText?: string }
) {
  if (input.resumeId) {
    const { data, error } = await supabase.from("resumes").select("parsed").eq("id", input.resumeId).single();
    if (error || !data) throw new Error("resume_not_found");
    const parsed = ParsedResume.safeParse(data.parsed);
    if (!parsed.success) throw new Error("resume_invalid");
    return { resume: parsed.data, tokens: 0 };
  }
  return parseResumeText(input.resumeText ?? "");
}
