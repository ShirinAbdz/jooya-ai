import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CandidateProfile } from "./types";

export async function getCandidateProfile(): Promise<CandidateProfile> {
  const supabase = await createClient();

  // Verify the current user through the Supabase session.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("UNAUTHENTICATED");
  }

  // Fetch the user's account and seeker profile in parallel.
  const [profileResult, seekerResult] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),

    supabase
      .from("seeker_profiles")
      .select("headline,bio,skills,experience_years,education,location")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (profileResult.error || seekerResult.error) {
    throw new Error("PROFILE_FETCH_FAILED");
  }

  if (!seekerResult.data) {
    throw new Error("SEEKER_PROFILE_NOT_FOUND");
  }

  const profile = profileResult.data;
  const seeker = seekerResult.data;

  return {
    name: profile.full_name,
    headline: seeker.headline,
    summary: seeker.bio,
    skills: seeker.skills ?? [],
    experienceYears: seeker.experience_years ?? 0,
    education: seeker.education,
    location: seeker.location,
  };
}
