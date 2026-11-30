import { generateText, Output } from "ai";
import { model } from "../model";
import { ResumeScore, Rubric } from "../schemas";
import { mapLimit, norm } from "../text";

export type ScreenInput = { id: string; name: string; text: string };

// PARALLEL WORKFLOW (map-reduce): build a rubric once, score every resume
// independently (3 at a time), then rank. It does NOT decide who to hire.
export async function screenResumes(a: { jobText: string; resumes: ScreenInput[]; locale: "fa" | "en" }) {
  let tokens = 0;
  const lang = a.locale === "fa" ? "Persian" : "English";

  const rubricRes = await generateText({
    model: model(),
    system:
      "Create a scoring rubric of 3 to 6 criteria for this job (skills, experience, relevance). " +
      "Give each criterion a short id, a name and a weight; weights are relative.",
    prompt: a.jobText,
    output: Output.object({ schema: Rubric }),
    maxOutputTokens: 800,
  });
  tokens += rubricRes.totalUsage?.totalTokens ?? 0;
  const raw = rubricRes.output.criteria.slice(0, 6);
  const sum = raw.reduce((s, c) => s + Math.max(c.weight, 0), 0) || 1;
  const rubric = raw.map((c) => ({ ...c, weight: (Math.max(c.weight, 0) / sum) * 100 })); // weights sum to 100

  const scored = await mapLimit(a.resumes, 3, async (r) => {
    const res = await generateText({
      model: model(),
      system: [
        "Score this resume against the rubric, 0-10 per criterion. For each criterion quote SHORT evidence copied exactly from the resume (or an empty string if none).",
        "Fairness: ignore name, gender, age, nationality, photo, marital status. Judge only job-relevant evidence.",
        `Write the summary and concerns in ${lang}. You assist a human; never say hire or reject.`,
      ].join("\n"),
      prompt: JSON.stringify({ rubric, job: a.jobText, resume: r.text }),
      output: Output.object({ schema: ResumeScore }),
      maxOutputTokens: 1500,
    });
    tokens += res.totalUsage?.totalTokens ?? 0;

    const criteria = rubric.map((c) => {
      const got = res.output.criteria.find((x) => x.id === c.id);
      const score = Math.min(10, Math.max(0, got?.score ?? 0));
      const evidence = got?.evidence ?? "";
      return {
        id: c.id, name: c.name, weight: Math.round(c.weight), score, evidence,
        evidenceFound: evidence === "" ? false : norm(r.text).includes(norm(evidence)), // anti-hallucination check
      };
    });
    const total = Math.round(rubric.reduce((s, c) => s + (c.weight * (criteria.find((x) => x.id === c.id)?.score ?? 0)) / 10, 0));
    return { id: r.id, name: r.name, total, criteria, summary: res.output.summary, concerns: res.output.concerns };
  });

  const ranked = scored.sort((x, y) => y.total - x.total);
  return { rubric, ranked, tokens, note: "Scores assist the reviewer; a human makes the decision." };
}
