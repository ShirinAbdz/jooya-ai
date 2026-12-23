import { z } from "zod";

// NOTE: no min/max constraints here on purpose (structured-output friendly).
// We clamp and slice values in code instead.

export const ParsedResume = z.object({
  name: z.string().nullable(),
  summary: z.string().nullable(),
  skills: z.array(z.string()),
  experience: z.array(
    z.object({
      company: z.string(),
      title: z.string(),
      period: z.string().nullable(),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({ school: z.string(), degree: z.string().nullable() }),
  ),
});
export type ParsedResume = z.infer<typeof ParsedResume>;

export const JobAnalysis = z.object({
  title: z.string(),
  requiredSkills: z.array(z.string()),
  niceToHaveSkills: z.array(z.string()),
  keywords: z.array(z.string()),
});
export type JobAnalysis = z.infer<typeof JobAnalysis>;

export const QuestionTexts = z.object({
  questions: z.array(z.object({ text: z.string() })),
});

export const Answer = z.object({
  questionId: z.string(),
  answer: z.enum(["yes", "familiar", "no"]),
  detail: z.string().max(500).optional(),
});
export type Answer = z.infer<typeof Answer>;

export const Rewrite = z.object({
  changes: z.array(
    z.object({
      id: z.string(),
      section: z.enum(["summary", "skills", "experience"]),
      before: z.string().nullable(), // exact text from the resume, or null for an addition
      after: z.string(),
      sourceType: z.enum(["resume", "answer"]),
      sourceRef: z.string(), // the resume sentence/skill, or the question id
    }),
  ),
});
export type Change = z.infer<typeof Rewrite>["changes"][number];

export const Verification = z.object({
  checks: z.array(
    z.object({ id: z.string(), supported: z.boolean(), reason: z.string() }),
  ),
});

export const MatcherResult = z.object({
  queries: z.array(z.string()),
  matches: z.array(
    z.object({ jobId: z.string(), reasons: z.array(z.string()) }),
  ),
});

export const Rubric = z.object({
  criteria: z.array(
    z.object({ id: z.string(), name: z.string(), weight: z.number() }),
  ),
});

export const ResumeScore = z.object({
  criteria: z.array(
    z.object({ id: z.string(), score: z.number(), evidence: z.string() }),
  ),
  summary: z.string(),
  concerns: z.array(z.string()),
});

export const JobDraft = z.object({
  title: z.string(),
  description: z.string(),
  requirements: z.array(z.string()),
  responsibilities: z.array(z.string()),
  skills: z.array(z.string()),
});

export const CandidateFinderResult = z.object({
  matches: z.array(
    z.object({
      candidateId: z.string().regex(/^candidate-\d+$/),
      reasons: z.array(z.string()),
    }),
  ),
});

export const CandidateEvaluation = z.object({
  summary: z.string(),
  strengths: z.array(
    z.object({ point: z.string(), evidence: z.string() }),
  ),
  gaps: z.array(z.object({ point: z.string(), evidence: z.string() })),
  interviewQuestions: z.array(z.string()),
});

export const ApplicationCoachResult = z.object({
  coverLetter: z.string(),
  interviewQuestions: z.array(
    z.object({ question: z.string(), preparation: z.string() }),
  ),
  talkingPoints: z.array(z.string()),
});

export const ResumeAnalysis = z.object({
  summary: z.string(),
  strengths: z.array(z.object({ point: z.string(), evidence: z.string() })),
  improvements: z.array(
    z.object({
      area: z.enum(["summary", "skills", "experience", "education", "format"]),
      issue: z.string(),
      suggestion: z.string(),
      evidence: z.string(),
    }),
  ),
});

export type ResumeAnalysis = z.infer<typeof ResumeAnalysis>;
