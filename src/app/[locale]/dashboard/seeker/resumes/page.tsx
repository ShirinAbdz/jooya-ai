import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { ParsedResume } from "@/lib/ai/schemas";
import {
  ResumesManager,
  type ResumeItem,
} from "@/components/dashboard/ResumesManager";

export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SeekerResumesPage({ params }: Props) {
  const { locale } = await params;

  await connection();
  await requireDashboardRole(locale, "seeker");

  const t = await getTranslations("Resumes");
  const supabase = await createClient();

  // RLS returns only this seeker's own resumes.
  const { data, error } = await supabase
    .from("resumes")
    .select("id, file_name, file_size, status, parsed, created_at")
    .order("created_at", { ascending: false });

  const resumes: ResumeItem[] = (data ?? []).map((row) => {
    // Validate what the database returns before showing it.
    const parsed = ParsedResume.safeParse(row.parsed);

    return {
      id: row.id,
      file_name: row.file_name,
      file_size: row.file_size,
      status: row.status,
      created_at: row.created_at,
      parsed: parsed.success ? parsed.data : null,
    };
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
          {t("loadFailed")}
        </div>
      ) : (
        <ResumesManager resumes={resumes} />
      )}
    </div>
  );
}
