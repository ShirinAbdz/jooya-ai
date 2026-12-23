import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { AgentSectionGroup, type AgentSectionItem } from "@/components/dashboard/AgentSectionNavigation";
import { JobMatcherCard } from "@/components/dashboard/JobMatcherCard";
import { ResumeAnalyzerCard } from "@/components/dashboard/ResumeAnalyzerCard";
import { ResumeTailorCard } from "@/components/dashboard/ResumeTailorCard";
import { ApplicationCoachCard } from "@/components/dashboard/ApplicationCoachCard";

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
  const { data, error } = await supabase
    .from("resumes")
    .select("id, file_name")
    .eq("status", "parsed")
    .order("created_at", { ascending: false });

  const agentItems: AgentSectionItem[] = [
    {
      id: "resume-analyzer",
      title: t("analyzer.title"),
      icon: "file-search",
      tone: "blue",
    },
    {
      id: "resume-tailor",
      title: t("tailor.title"),
      icon: "wand",
      tone: "violet",
    },
    {
      id: "job-matcher",
      title: t("matcher.title"),
      icon: "bot",
      tone: "emerald",
    },
    {
      id: "application-coach",
      title: t("coach.title"),
      icon: "message",
      tone: "amber",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {t("errors.RESUMES_READ_FAILED")}
        </p>
      ) : (
        <AgentSectionGroup
          items={agentItems}
          title={t("selectorTitle")}
          description={t("selectorDescription")}
        >
          <ResumeAnalyzerCard resumes={data ?? []} />
          <ResumeTailorCard resumes={data ?? []} />
          <JobMatcherCard resumes={data ?? []} />
          <ApplicationCoachCard resumes={data ?? []} />
        </AgentSectionGroup>
      )}
    </div>
  );
}
