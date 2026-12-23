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
  const raw = rubricRes.output.criteria
    .filter((criterion) => Number.isFinite(criterion.weight))
    .slice(0, 6);
  if (raw.length === 0) throw new Error("SCREENER_EMPTY_RUBRIC");
  const weights = raw.map((criterion) => Math.max(criterion.weight, 0));
  const sum = weights.reduce((total, weight) => total + weight, 0);
  const rubric = raw.map((criterion, index) => ({
    ...criterion,
    weight: sum > 0 ? (weights[index] / sum) * 100 : 100 / raw.length,
  }));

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

    const criteria = rubric.map((criterion) => {
      const got = res.output.criteria.find((item) => item.id === criterion.id);
      const score = Number.isFinite(got?.score)
        ? Math.min(10, Math.max(0, got?.score ?? 0))
        : 0;
      const evidence = got?.evidence ?? "";
      return {
        id: criterion.id,
        name: criterion.name,
        weight: Math.round(criterion.weight),
        score,
        evidence,
        evidenceFound: evidence === "" ? false : norm(r.text).includes(norm(evidence)),
      };
    });
    const total = Math.round(
      rubric.reduce(
        (score, criterion) =>
          score +
          (criterion.weight *
            (criteria.find((item) => item.id === criterion.id)?.score ?? 0)) /
            10,
        0,
      ),
    );
    return {
      id: r.id,
      name: r.name,
      total,
      criteria,
      summary: res.output.summary,
      concerns: res.output.concerns,
    };
  });

  const ranked = scored.sort((x, y) => y.total - x.total);
  return {
    rubric,
    ranked,
    tokens,
    note:
      a.locale === "fa"
        ? "این امتیازها فقط برای کمک به بررسی هستند و تصمیم نهایی را انسان می‌گیرد."
        : "Scores assist the reviewer; a human makes the decision.",
  };
}
