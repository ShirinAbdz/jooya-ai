import { generateText, Output, stepCountIs } from "ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { model } from "../model";
import { MatcherResult } from "../schemas";
import { makeJobTools } from "../tools";
import { overlap } from "../text";
import type { CandidateProfile } from "../types";

// Job Matcher uses the candidate's actual Jooya profile.
// It must never invent missing experience or qualifications.
export async function runJobMatcher(a: {
  supabase: SupabaseClient;
  profile: CandidateProfile;
  preferences?: string;
  locale: "fa" | "en";
}) {
  const { tools, seen } = makeJobTools(a.supabase, a.profile.skills);
  const lang = a.locale === "fa" ? "Persian" : "English";

  const result = await generateText({
    model: model(),
    system: [
      "You are Jooya's Job Matcher. Find the best published jobs for this candidate from Jooya's job database.",
      "Search using several relevant keyword combinations based on the candidate's skills, headline, and profile.",
      "Review search results, broaden or change queries when needed, and use score_match for promising jobs.",
      "Only recommend jobs returned by your tools. Never invent jobs, IDs, qualifications, or candidate experience.",
      "Use the candidate's actual profile information. Missing information must not be assumed.",
      `Write each recommendation reason in ${lang}, in 1-2 short sentences, based on the candidate's real profile.`,
    ].join("\n"),
    prompt: JSON.stringify({
      candidate: {
        headline: a.profile.headline,
        summary: a.profile.summary,
        skills: a.profile.skills,
        experienceYears: a.profile.experienceYears,
        education: a.profile.education,
        location: a.profile.location,
        recentRoles: a.profile.recentRoles ?? null,
      },
      preferences: a.preferences ?? null,
    }),
    tools,
    stopWhen: stepCountIs(8),
    output: Output.object({ schema: MatcherResult }),
    maxOutputTokens: 2500,
  });

  const out = result.output;

  const matches = out.matches
    .filter((match) => seen.has(match.jobId))
    .map((match) => {
      const job = seen.get(match.jobId)!;
      const skillMatch = overlap(a.profile.skills, job.skills);

      return {
        jobId: match.jobId,
        title: job.title,
        company: job.company,
        score: skillMatch.score,
        missingSkills: skillMatch.missing,
        reasons: match.reasons,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    queries: out.queries,
    matches,
    steps: result.steps.length,
    tokens: result.totalUsage?.totalTokens ?? 0,
  };
}
