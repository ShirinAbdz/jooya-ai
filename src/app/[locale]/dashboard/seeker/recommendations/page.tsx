import { connection } from "next/server";
import { Bookmark } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { PageTitle } from "@/components/shared/Surface";
import { JobRow } from "@/components/shared/JobRow";
import { sampleJobs } from "@/lib/sample/data";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

// TODO: feed from lib/ai/agents/job-matcher (/api/ai/job-matcher).
export default async function RecommendationsPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");
  const isFa = locale === "fa";
  const fmt = new Intl.NumberFormat(isFa ? "fa-IR" : "en-US");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle
        title={isFa ? "پیشنهادهای شغلی مناسب شما" : "Job suggestions for you"}
        subtitle={
          isFa
            ? "بر اساس رزومه و مهارت‌های شما انتخاب شده‌اند."
            : "Chosen from your resume and skills."
        }
      />
      <div className="space-y-3">
        {sampleJobs.map((job) => (
          <JobRow
            key={job.id}
            job={job}
            locale={locale}
            trailing={
              <div className="flex flex-col items-end gap-2">
                <Bookmark className="size-5 text-muted-foreground" />
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {fmt.format(job.match)}
                  {isFa ? "٪ تطابق" : "% match"}
                </span>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}
