import { NextResponse } from "next/server";
import { z } from "zod";

import { authorizeAgent } from "@/lib/ai/authorize-agent";
import {
  extractJobCriteria,
  findCandidates,
} from "@/lib/ai/agents/recruitment";
import { trackRun } from "@/lib/ai/log";

export const maxDuration = 60;

const RequestSchema = z.object({
  jobText: z.string().trim().min(50).max(15000),
  locale: z.enum(["fa", "en"]),
});
const CandidateRowsSchema = z.array(
  z.object({
    candidate_id: z.string().uuid(),
    headline: z.string().nullable(),
    skills: z.array(z.string()).nullable(),
    experience_years: z.number().nullable(),
  }),
);

export async function POST(request: Request) {
  const auth = await authorizeAgent({
    role: "employer",
    agent: "candidate_finder",
    limit: 3,
    windowMs: 60_000,
  });
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const input = RequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    const criteria = await extractJobCriteria(input.data.jobText);
    const searchTerms = [
      ...criteria.requiredSkills,
      ...criteria.niceToHaveSkills,
      ...criteria.keywords,
    ]
      .map((term) => term.trim().slice(0, 100))
      .filter(Boolean)
      .filter((term, index, terms) => terms.indexOf(term) === index)
      .slice(0, 30);

    if (searchTerms.length === 0) {
      const data = await trackRun(
        {
          userId: auth.user.id,
          agent: "candidate_finder",
          input: {
            jobTextLength: input.data.jobText.length,
            criteriaCount: 0,
            candidateCount: 0,
            locale: input.data.locale,
          },
        },
        async () => ({
          data: { matches: [] },
          tokens: criteria.tokens,
          summary: { matchCount: 0 },
        }),
      );
      return NextResponse.json({ success: true, data });
    }

    const { data: candidates, error: candidateError } = await auth.supabase.rpc(
      "search_candidates_for_employer",
      { search_terms: searchTerms },
    );

    if (candidateError) {
      console.error("Candidate Finder profile search failed:", candidateError.message);
      return NextResponse.json(
        { error: "CANDIDATE_SEARCH_FAILED" },
        { status: 500 },
      );
    }

    const candidateRows = CandidateRowsSchema.safeParse(candidates ?? []);
    if (!candidateRows.success) {
      console.error("Candidate Finder profile search returned invalid data.");
      return NextResponse.json(
        { error: "CANDIDATE_SEARCH_FAILED" },
        { status: 500 },
      );
    }

    const data = await trackRun(
      {
        userId: auth.user.id,
        agent: "candidate_finder",
        input: {
          jobTextLength: input.data.jobText.length,
          criteriaCount: searchTerms.length,
          candidateCount: candidateRows.data.length,
          locale: input.data.locale,
        },
      },
      async () => {
        const result = await findCandidates({
          jobText: input.data.jobText,
          jobCriteria: criteria,
          candidates: candidateRows.data.map((candidate, index) => ({
            candidateId: `candidate-${index + 1}`,
            headline: candidate.headline,
            skills: candidate.skills ?? [],
            experienceYears: candidate.experience_years ?? 0,
          })),
          locale: input.data.locale,
        });

        return {
          data: {
            matches: result.matches.map(({ reasons, profile }) => ({
              reasons,
              profile: {
                headline: profile.headline,
                skills: profile.skills,
                experienceYears: profile.experienceYears,
              },
            })),
          },
          tokens: criteria.tokens + result.tokens,
          summary: { matchCount: result.matches.length },
        };
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(
      "Candidate Finder failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "CANDIDATE_FINDER_FAILED" },
      { status: 500 },
    );
  }
}
