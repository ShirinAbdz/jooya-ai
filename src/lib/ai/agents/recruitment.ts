import { generateText, Output } from "ai";

import { model } from "../model";
import {
  ApplicationCoachResult,
  CandidateEvaluation,
  CandidateFinderResult,
  JobAnalysis,
  JobDraft,
  type ParsedResume,
} from "../schemas";
import { norm, resumeToText } from "../text";

type Locale = "fa" | "en";

export function candidateResumeText(resume: ParsedResume) {
  return resumeToText({ ...resume, name: null })
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted]")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[redacted]")
    .replace(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{3,4})[\s.-]\d{3,4}[\s.-]\d{3,4}/g, "[redacted]");
}

export async function writeJobDraft(input: {
  prompt: string;
  locale: Locale;
}) {
  const result = await generateText({
    model: model(),
    system: [
      "Write a clear, inclusive job post using only the facts provided by the employer.",
      "Do not invent company facts, compensation, benefits, requirements, or policies.",
      `Write in ${input.locale === "fa" ? "Persian" : "English"}.`,
    ].join("\n"),
    prompt: input.prompt,
    output: Output.object({ schema: JobDraft }),
    maxOutputTokens: 3000,
  });

  return { ...result.output, tokens: result.totalUsage?.totalTokens ?? 0 };
}

export async function extractJobCriteria(jobText: string) {
  const result = await generateText({
    model: model(),
    system:
      "Extract only job-related skills and keywords explicitly stated in this job description. Do not infer requirements.",
    prompt: jobText,
    output: Output.object({ schema: JobAnalysis }),
    maxOutputTokens: 1200,
  });

  return { ...result.output, tokens: result.totalUsage?.totalTokens ?? 0 };
}

export async function findCandidates(input: {
  jobText: string;
  jobCriteria: {
    requiredSkills: string[];
    niceToHaveSkills: string[];
    keywords: string[];
  };
  candidates: {
    candidateId: string;
    headline: string | null;
    skills: string[];
    experienceYears: number;
  }[];
  locale: Locale;
}) {
  if (input.candidates.length === 0) {
    return { matches: [], tokens: 0 };
  }

  const result = await generateText({
    model: model(),
    system: [
      "Match these anonymized professional profiles to the job using only their listed skills, headline and experience.",
      "Ignore name, gender, age, nationality, photo, marital status and other protected traits.",
      "Do not assume missing experience or qualifications. Return only supplied candidate IDs.",
      `Give concise evidence-based reasons in ${input.locale === "fa" ? "Persian." : "English."}`,
    ].join("\n"),
    prompt: JSON.stringify({
      job: {
        ...input.jobCriteria,
        description: input.jobText,
      },
      candidates: input.candidates,
    }),
    output: Output.object({ schema: CandidateFinderResult }),
    maxOutputTokens: 2500,
  });

  const candidatesById = new Map(
    input.candidates.map((candidate) => [candidate.candidateId, candidate]),
  );
  const matches = result.output.matches
    .filter((match) => candidatesById.has(match.candidateId))
    .slice(0, 20)
    .map((match) => ({
      ...match,
      profile: candidatesById.get(match.candidateId)!,
    }));

  return { matches, tokens: result.totalUsage?.totalTokens ?? 0 };
}

export async function coachApplication(input: {
  resume: ParsedResume;
  jobText: string;
  locale: Locale;
}) {
  const resumeText = candidateResumeText(input.resume);
  const result = await generateText({
    model: model(),
    system: [
      "Help the candidate prepare for this specific job using only facts in their resume.",
      "Never invent skills, employers, dates, achievements, metrics or experience.",
      "The cover letter must not claim facts unsupported by the resume.",
      "Give practical interview questions and preparation guidance grounded in the resume and job.",
      `Write in ${input.locale === "fa" ? "Persian" : "English"}.`,
    ].join("\n"),
    prompt: JSON.stringify({ jobDescription: input.jobText, resume: resumeText }),
    output: Output.object({ schema: ApplicationCoachResult }),
    maxOutputTokens: 3500,
  });

  return {
    ...result.output,
    talkingPoints: result.output.talkingPoints.slice(0, 8),
    interviewQuestions: result.output.interviewQuestions.slice(0, 8),
    tokens: result.totalUsage?.totalTokens ?? 0,
  };
}

export async function evaluateCandidate(input: {
  jobText: string;
  resume: ParsedResume;
  locale: Locale;
}) {
  const resumeText = candidateResumeText(input.resume);
  const result = await generateText({
    model: model(),
    system: [
      "Evaluate how this resume's documented evidence relates to the job criteria.",
      "Do not decide whether to hire or reject. Support human review only.",
      "Ignore name, gender, age, nationality, photo, marital status and other protected traits.",
      "Every evidence field must be an exact short quote from the resume, or an empty string.",
      "Never invent skills, employers, dates, achievements or metrics.",
      `Write in ${input.locale === "fa" ? "Persian" : "English"}.`,
    ].join("\n"),
    prompt: JSON.stringify({ job: input.jobText, resume: resumeText }),
    output: Output.object({ schema: CandidateEvaluation }),
    maxOutputTokens: 2500,
  });

  const includesEvidence = (evidence: string) =>
    evidence.trim() !== "" && norm(resumeText).includes(norm(evidence));

  return {
    ...result.output,
    strengths: result.output.strengths
      .filter((item) => includesEvidence(item.evidence))
      .slice(0, 8),
    gaps: result.output.gaps.slice(0, 8).map((item) => ({
      ...item,
      evidence: includesEvidence(item.evidence) ? item.evidence : "",
    })),
    interviewQuestions: result.output.interviewQuestions.slice(0, 8),
    tokens: result.totalUsage?.totalTokens ?? 0,
  };
}
