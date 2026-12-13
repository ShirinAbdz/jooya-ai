import { connection } from "next/server";
import { ClipboardList } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { PageTitle } from "@/components/shared/Surface";
import { ApplicationsList, type AppItem } from "@/components/dashboard/ApplicationsList";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function ApplicationsPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");
  const isFa = locale === "fa";

  const supabase = await createClient();
  const user = await getCurrentUser();

  let items: AppItem[] = [];

  if (user) {
    const { data: apps } = await supabase
      .from("applications")
      .select("id, job_id, status, created_at")
      .eq("seeker_id", user.id)
      .order("created_at", { ascending: false });

    const ids = (apps ?? []).map((a) => a.job_id);
    const { data: jobs } = ids.length
      ? await supabase
          .from("public_jobs")
          .select("id, title, company_name, location")
          .in("id", ids)
      : { data: [] };

    const byId = new Map((jobs ?? []).map((j) => [j.id, j]));
    items = (apps ?? []).map((a) => {
      const j = byId.get(a.job_id);
      return {
        id: a.id,
        jobId: a.job_id,
        title: j?.title ?? "—",
        company: j?.company_name ?? "",
        location: j?.location ?? "",
        status: a.status,
        createdAt: a.created_at,
      };
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle
        title={isFa ? "درخواست‌های من" : "My applications"}
        subtitle={
          isFa
            ? "وضعیت درخواست‌های همکاری خودت رو دنبال کن."
            : "Track the status of your applications."
        }
      />
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <ClipboardList className="mx-auto mb-3 size-8 text-muted-foreground" />
          <p className="font-medium">
            {isFa ? "هنوز درخواستی ثبت نکرده‌ای." : "No applications yet."}
          </p>
        </div>
      ) : (
        <ApplicationsList items={items} isFa={isFa} locale={locale} />
      )}
    </div>
  );
}
