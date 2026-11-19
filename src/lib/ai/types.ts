export type CandidateProfile = {
  name: string | null;
  headline: string | null;
  summary: string | null;
  skills: string[];
  experienceYears: number;
  education: string | null;
  location: string | null;
};