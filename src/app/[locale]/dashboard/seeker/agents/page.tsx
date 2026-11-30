import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { JobMatcherCard } from "@/components/dashboard/JobMatcherCard";
import { ResumeAnalyzerCard } from "@/components/dashboard/ResumeAnalyzerCard";
import { ResumeTailorCard } from "@/components/dashboard/ResumeTailorCard";

export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SeekerAgentsPage({ params }: Props) {
  const { locale } = await params;

  await connection();
  await requireDashboardRole(locale, "seeker");

  const t = await getTranslations("AgentsPage");
  const supabase = await createClient();

  // Only analyzed resumes can be used by the agent. RLS returns only my own.
  const { data } = await supabase
    .from("resumes")
    .select("id, file_name")
    .eq("status", "parsed")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <ResumeAnalyzerCard resumes={data ?? []} />

      <ResumeTailorCard resumes={data ?? []} />

      <JobMatcherCard resumes={data ?? []} />
    </div>
  );
}
