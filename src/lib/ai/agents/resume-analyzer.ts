import { generateText, Output } from "ai";
import { model } from "../model";
import { ResumeAnalysis, type ParsedResume } from "../schemas";
import { norm, resumeToText } from "../text";

// Resume Analyzer: reads ONE parsed resume and explains strengths and what to improve.
// It never edits the resume and never invents facts. Every strength must quote
// the resume, and we verify those quotes in plain code (anti-hallucination).
// Feedback we cannot trust: date-in-the-future claims and links/contact details.
const UNRELIABLE_FEEDBACK =
  /future|beyond the current date|after today|آینده|بعد از تاریخ امروز|portfolio|github profile|linkedin|contact|e-?mail|phone|پورتفولیو|لینکدین|اطلاعات تماس|ایمیل|شماره تماس/i;

export async function runResumeAnalyzer(a: {
  resume: ParsedResume;
  locale: "fa" | "en";
}) {
  const lang = a.locale === "fa" ? "Persian" : "English";
  const text = resumeToText(a.resume);

  const today = new Date().toISOString().slice(0, 10);

  const system = [
    "You are Jooya's Resume Analyzer. Review the resume and give honest, useful feedback.",
    "You MUST fill every field. Never return an empty object.",
    "Strengths: for each, 'evidence' must be a SHORT quote copied EXACTLY from the resume text.",
    "Improvements: say what is weak or missing and HOW to improve it. 'evidence' is an exact quote of the weak text, or an empty string when something is missing.",
    "Never invent skills, employers, dates, numbers or achievements. Never write example numbers or percentages in suggestions.",
    "Each strength 'point' must be directly supported by its quote. Do not claim anything the quote does not say.",
    "Suggestions may only tell the user what kind of real information to add (for example: add a measurable result if it is true).",
    "Ignore name, gender, age, nationality and photo. Judge only the content.",
    `Write summary, points, issues and suggestions in ${lang}. Keep evidence in the original language.`,
    "Give 3 to 5 strengths and 3 to 6 improvements, most important first.",
    `Today is ${today}. Dates up to today are in the past and are valid; only comment on dates that are after today.`,
    "You only see the resume's summary, skills, work experience and education (school and degree). Contact details, graduation years and visual layout are NOT part of your input, so never comment on them.",
  ].join("\n");

  const prompt = `Analyze this resume and return the full analysis.\n\nRESUME:\n${text}`;

  let tokens = 0;
  let out: ResumeAnalysis | null = null;

  // Small models sometimes return an empty object. Try up to 2 times.
  for (let attempt = 0; attempt < 2 && !out; attempt++) {
    const res = await generateText({
      model: model(),
      system,
      prompt,
      output: Output.object({ schema: ResumeAnalysis }),
      maxOutputTokens: 6000,
    });

    tokens += res.totalUsage?.totalTokens ?? 0;

    const candidate = res.output as Partial<ResumeAnalysis> | undefined;
    const isEmpty =
      !candidate?.summary &&
      !(candidate?.strengths?.length ?? 0) &&
      !(candidate?.improvements?.length ?? 0);

    if (!isEmpty) out = candidate as ResumeAnalysis;
  }

  // Do not pretend success when the model gave nothing useful.
  if (!out) throw new Error("ANALYZER_EMPTY_OUTPUT");

  const haystack = norm(text);
  const found = (quote: string) =>
    quote.trim() !== "" && haystack.includes(norm(quote));

  // Keep only strengths whose quote really exists in the resume.
  const strengths = (out.strengths ?? [])
    .filter((item) => found(item.evidence))
    .slice(0, 5);

  // Helpers to catch made-up example numbers (the model must never invent numbers).
  const toLatinDigits = (value: string) =>
    value.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const resumeNumbers = new Set(toLatinDigits(text).match(/\d+/g) ?? []);
  // Remove "(for example 20% ...)" style examples that contain numbers.
  const stripExampleNumbers = (value: string) =>
    value.replace(/\s*[(（][^)）]*[\d۰-۹][^)）]*[)）]/g, "");

  const improvements = (out.improvements ?? [])
    // The model cannot see graduation years, so education feedback is unreliable.
    .filter((item) => item.area !== "education")
    // Small models compare dates badly ("2026 is in the future" when it is not),
    // and they cannot see links or contact details. Drop those complaints.
    .filter(
      (item) =>
        !UNRELIABLE_FEEDBACK.test(`${item.issue} ${item.suggestion}`),
    )
    .map((item) => ({
      ...item,
      suggestion: stripExampleNumbers(item.suggestion),
      // Blank out a quote that is not really in the resume.
      evidence: found(item.evidence) ? item.evidence : "",
    }))
    // Drop any suggestion that still contains a number not found in the resume.
    .filter((item) =>
      (toLatinDigits(item.suggestion).match(/\d+/g) ?? []).every((n) =>
        resumeNumbers.has(n),
      ),
    )
    .slice(0, 6);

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
    tokens,
  };
}
