import type { ParsedResume } from "./schemas";
import { norm } from "./text";
import type { CandidateProfile } from "./types";

// Combine the seeker's Jooya profile with a resume THEY chose.
// Nothing is invented: skills are only the union of what is already in the
// profile and in the resume, and roles are copied as written in the resume.
export function mergeResumeIntoProfile(
  profile: CandidateProfile,
  resume: ParsedResume,
): CandidateProfile {
  const seen = new Set<string>();
  const skills: string[] = [];

  for (const skill of [...profile.skills, ...resume.skills]) {
    const key = norm(skill);

    if (key && !seen.has(key)) {
      seen.add(key);
      skills.push(skill);
    }
  }

  return {
    ...profile,
    skills: skills.slice(0, 60),
    summary: profile.summary ?? resume.summary,
    recentRoles: resume.experience.slice(0, 3).map((item) => ({
      title: item.title,
      company: item.company,
    })),
  };
}
