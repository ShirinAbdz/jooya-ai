import { generateText, Output } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { model } from "../model";
import {
  Answer, JobAnalysis, QuestionTexts, Rewrite, Verification,
  type Change, type ParsedResume,
} from "../schemas";
import { applyChanges, coverage, hasTerm, resumeToText } from "../text";

type Locale = "fa" | "en";
const langName = (l: Locale) => (l === "fa" ? "Persian" : "English");

/**
 * PHASE 1 (workflow): analyze the job, find the gaps, and ASK the user.
 * The run is saved with status "waiting_user" so the user can answer later.
 */
export async function startTailor(a: {
  supabase: SupabaseClient; userId: string; locale: Locale; resume: ParsedResume; jobText: string;
}) {
  let tokens = 0;
  const text = resumeToText(a.resume);

  const analysisRes = await generateText({
    model: model(),
    system:
      "Analyze this job post. List required skills, nice-to-have skills and ATS keywords. " +
      "Use short canonical names (e.g. 'React', 'PostgreSQL'). Only things written in the post.",
    prompt: a.jobText,
    output: Output.object({ schema: JobAnalysis }),
    maxOutputTokens: 1500,
  });
  const analysis = analysisRes.output;
  tokens += analysisRes.totalUsage?.totalTokens ?? 0;

  // Gaps are computed in plain code: required skills not found in the resume
  const gaps = analysis.requiredSkills.filter((s) => !hasTerm(text, s)).slice(0, 6);

  let questions: { id: string; skill: string; text: string }[] = [];
  if (gaps.length) {
    const q = await generateText({
      model: model(),
      system:
        `For each skill below write ONE short question in ${langName(a.locale)} asking whether the candidate ` +
        "really has experience with it. Keep the same order. Do not assume the answer.",
      prompt: JSON.stringify(gaps),
      output: Output.object({ schema: QuestionTexts }),
      maxOutputTokens: 800,
    });
    tokens += q.totalUsage?.totalTokens ?? 0;
    questions = gaps.map((skill, i) => ({ id: `q${i + 1}`, skill, text: q.output.questions[i]?.text ?? skill }));
  }

  const keywords = [...analysis.requiredSkills, ...analysis.keywords];
  const scoreBefore = coverage(text, keywords);

  const { data, error } = await a.supabase
    .from("tailor_runs")
    .insert({
      user_id: a.userId, locale: a.locale, job_text: a.jobText, resume: a.resume,
      analysis, questions, status: "waiting_user",
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("save_run_failed");

  return { runId: data.id as string, analysis, questions, scoreBefore, tokens };
}

/**
 * PHASE 2: rewrite ONLY from the resume + the user's confirmed answers,
 * then a separate verifier checks every change (anti-hallucination).
 */
export async function finishTailor(a: {
  supabase: SupabaseClient; runId: string; answers: Answer[];
}) {
  let tokens = 0;
  const { data: run } = await a.supabase.from("tailor_runs").select("*").eq("id", a.runId).single();
  if (!run) throw new Error("run_not_found");
  if (run.status !== "waiting_user") throw new Error("run_already_finished");

  const resume = run.resume as ParsedResume;
  const analysis = run.analysis as JobAnalysis;
  const questions = run.questions as { id: string; skill: string }[];
  const text = resumeToText(resume);

  // Keep only answers that belong to real questions
  const answers = a.answers.filter((x) => questions.some((q) => q.id === x.questionId));
  const facts = answers.map((x) => ({
    questionId: x.questionId,
    skill: questions.find((q) => q.id === x.questionId)!.skill,
    answer: x.answer,
    detail: x.detail ?? null,
  }));

  const rewrite = await generateText({
    model: model(),
    system: [
      "You tailor a resume to a job. You may ONLY rephrase, reorder and emphasize content that already exists in the resume.",
      "A skill from the gap list may be added ONLY if the user answered 'yes' (sourceType 'answer', sourceRef = the question id). If 'familiar', add it only under skills as 'Familiar with X'. If 'no', never mention it.",
      "NEVER invent employers, titles, dates, numbers or tools.",
      "'before' must be copied EXACTLY from the resume text, or null for an addition. Each change needs a source.",
      "Prefer a few high-impact changes (max 8). Write in the language of the resume.",
    ].join("\n"),
    prompt: JSON.stringify({ resumeText: text, job: analysis, userAnswers: facts }),
    output: Output.object({ schema: Rewrite }),
    maxOutputTokens: 3000,
  });
  tokens += rewrite.totalUsage?.totalTokens ?? 0;
  const proposed: Change[] = rewrite.output.changes.slice(0, 8);

  // Independent verifier: a different instruction, a different job
  const verify = await generateText({
    model: model(),
    system:
      "You are a strict fact checker. For each proposed change decide if EVERY fact in 'after' is supported by the resume text " +
      "or by a user answer of 'yes'/'familiar' (for 'familiar' only the wording 'familiar with'). Unsupported = supported:false.",
    prompt: JSON.stringify({ resumeText: text, userAnswers: facts, changes: proposed }),
    output: Output.object({ schema: Verification }),
    maxOutputTokens: 1500,
  });
  tokens += verify.totalUsage?.totalTokens ?? 0;

  const ok = new Set(verify.output.checks.filter((c) => c.supported).map((c) => c.id));
  const verified = proposed.filter((c) => ok.has(c.id));
  const rejected = proposed
    .filter((c) => !ok.has(c.id))
    .map((c) => ({ ...c, reason: verify.output.checks.find((k) => k.id === c.id)?.reason ?? "unverified" }));

  const keywords = [...analysis.requiredSkills, ...analysis.keywords];
  const result = {
    changes: verified, // the UI will let the user accept/reject each one
    rejected,
    scoreBefore: coverage(text, keywords),
    scoreAfter: coverage(applyChanges(text, verified), keywords),
    provenancePct: proposed.length ? Math.round((100 * verified.length) / proposed.length) : 100,
  };

  await a.supabase.from("tailor_runs").update({ answers, result, status: "done" }).eq("id", a.runId);
  return { ...result, tokens };
}
