import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { ResumeAnalyzerCard } from "@/components/dashboard/ResumeAnalyzerCard";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function ResumeAnalysisPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");

  const supabase = await createClient();
  const { data: resumes, error } = await supabase
    .from("resumes")
    .select("id, file_name")
    .eq("status", "parsed")
    .order("created_at", { ascending: false });

  if (error) {
    const t = await getTranslations("Resumes");

    return (
      <div
        role="alert"
        className="mx-auto max-w-4xl rounded-xl border border-destructive/30 p-6 text-sm text-destructive"
      >
        {t("loadFailed")}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ResumeAnalyzerCard resumes={resumes ?? []} />
    </div>
  );
}
