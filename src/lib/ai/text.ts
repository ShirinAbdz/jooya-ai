import type { Change, ParsedResume } from "./schemas";

export const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function resumeToText(r: ParsedResume): string {
  const lines: string[] = [];
  if (r.name) lines.push(r.name);
  if (r.summary) lines.push(r.summary);
  if (r.skills.length) lines.push("Skills: " + r.skills.join(", "));
  for (const e of r.experience) {
    lines.push(
      `${e.title} - ${e.company}${e.period ? " (" + e.period + ")" : ""}`,
    );
    for (const b of e.bullets) lines.push("- " + b);
  }
  for (const ed of r.education)
    lines.push(`${ed.degree ?? ""} ${ed.school}`.trim());
  return lines.join("\n");
}

// Skill overlap between a resume and a job (deterministic, no LLM)
// Same skill written differently: "React.js", "reactjs", "React" -> "react"
const canon = (s: string) => {
  const flat = s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  return flat.length > 4 && flat.endsWith("js") ? flat.slice(0, -2) : flat;
};

export function overlap(resumeSkills: string[], jobSkills: string[]) {
  const mine = new Set(resumeSkills.map(canon));
  const matched = jobSkills.filter((s) => mine.has(canon(s)));
  const missing = jobSkills.filter((s) => !mine.has(canon(s)));
  const score = jobSkills.length
    ? Math.round((100 * matched.length) / jobSkills.length)
    : 0;
  return { score, matched, missing };
}

export function applyChanges(text: string, changes: Change[]): string {
  let out = text;
  for (const c of changes) {
    if (c.before && out.includes(c.before))
      out = out.replace(c.before, c.after);
    else out += "\n" + c.after;
  }
  return out;
}

export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (x: T) => Promise<R>,
) {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += limit) {
    out.push(...(await Promise.all(items.slice(i, i + limit).map(fn))));
  }
  return out;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whole-word match: "java" must not match inside "javascript", "r" not inside "react".
export const hasTerm = (text: string, term: string) => {
  const t = norm(term);
  if (!t) return false;
  return new RegExp(
    `(^|[^\\p{L}\\p{N}])${escapeRe(t)}($|[^\\p{L}\\p{N}])`,
    "u",
  ).test(norm(text));
};

export function coverage(text: string, keywords: string[]): number {
  const list = [...new Set(keywords.map(norm))].filter(Boolean);
  if (!list.length) return 0;
  return Math.round(
    (100 * list.filter((k) => hasTerm(text, k)).length) / list.length,
  );
}
