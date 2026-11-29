export type CandidateProfile = {
  name: string | null;
  headline: string | null;
  summary: string | null;
  skills: string[];
  experienceYears: number;
  education: string | null;
  location: string | null;
  // Filled only when the seeker picks a resume (copied from the resume).
  recentRoles?: { title: string; company: string }[];
};
