
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";

import type { PublicJob } from "@/components/jobs/types";

export async function getPublicJobs() {
  "use cache";

  cacheLife("minutes");
  cacheTag("public-jobs");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );

  const { data, error } = await supabase
    .from("public_jobs")
    .select("*")
    .order("published_at", { ascending: false });

  return {
    jobs: (data ?? []) as PublicJob[],
    error: error?.message ?? null,
  };
}
