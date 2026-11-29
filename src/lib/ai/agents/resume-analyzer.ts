import { generateText, Output } from "ai";
import { model } from "../model";
import { ResumeAnalysis, type ParsedResume } from "../schemas";
import { norm, resumeToText } from "../text";

// Resume Analyzer: reads ONE parsed resume and explains strengths and what to improve.
// It never edits the resume and never invents facts. Every strength must quote
// the resume, and we verify those quotes in plain code (anti-hallucination).
export async function runResumeAnalyzer(a: {
  resume: ParsedResume;
  locale: "fa" | "en";
}) {
  const lang = a.locale === "fa" ? "Persian" : "English";
  const text = resumeToText(a.resume);

  const res = await generateText({
    model: model(),
    system: [
      "You are Jooya's Resume Analyzer. Review the resume and give honest, useful feedback.",
      "Strengths: for each, 'evidence' must be a SHORT quote copied EXACTLY from the resume text.",
      "Improvements: say what is weak or missing and HOW to improve it. 'evidence' is an exact quote of the weak text, or an empty string when something is missing.",
      "Never invent skills, employers, dates, numbers or achievements. Never write fake example numbers.",
      "Suggestions may only tell the user what kind of real information to add (for example: add a measurable result if it is true).",
      "Ignore name, gender, age, nationality and photo. Judge only the content.",
      `Write summary, points, issues and suggestions in ${lang}. Keep evidence in the original language.`,
      "Give at most 5 strengths and at most 6 improvements, most important first.",
    ].join("\n"),
    prompt: text,
    output: Output.object({ schema: ResumeAnalysis }),
    maxOutputTokens: 3000,
  });

  const out = res.output;
  const haystack = norm(text);
  const found = (quote: string) =>
    quote.trim() !== "" && haystack.includes(norm(quote));

  // Keep only strengths whose quote really exists in the resume.
  const strengths = (out.strengths ?? [])
    .filter((item) => found(item.evidence))
    .slice(0, 5);

  // For improvements, blank out a quote that is not really in the resume.
  const improvements = (out.improvements ?? []).slice(0, 6).map((item) => ({
    ...item,
    evidence: found(item.evidence) ? item.evidence : "",
  }));

  // Plain facts counted in code, not by the model.
  const bullets = a.resume.experience.flatMap((job) => job.bullets);
  const stats = {
    skills: a.resume.skills.length,
    jobs: a.resume.experience.length,
    bullets: bullets.length,
    bulletsWithNumbers: bullets.filter((bullet) => /\d/.test(bullet)).length,
    hasSummary: Boolean(a.resume.summary?.trim()),
  };

  return {
    summary: out.summary ?? "",
    strengths,
    improvements,
    stats,
    tokens: res.totalUsage?.totalTokens ?? 0,
  };
}
