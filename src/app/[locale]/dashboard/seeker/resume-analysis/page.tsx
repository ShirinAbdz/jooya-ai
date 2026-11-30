import { connection } from "next/server";
import { Check, X } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { PageTitle, Surface, ProgressRing } from "@/components/shared/Surface";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

// TODO: feed from the resume screener agent (lib/ai/agents/resume-screener).
export default async function ResumeAnalysisPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");
  const isFa = locale === "fa";

  const checks = [
    { ok: true, fa: "مهارت‌های کلیدی", en: "Key skills" },
    { ok: true, fa: "تجربه کاری", en: "Work experience" },
    { ok: true, fa: "تناسب با شغل", en: "Job fit" },
    { ok: false, fa: "خلاصه حرفه‌ای", en: "Professional summary" },
  ];
  const bars = [55, 70, 40, 85, 65];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageTitle
        title={isFa ? "تحلیل رزومه با هوش مصنوعی" : "AI resume analysis"}
        subtitle={
          isFa
            ? "نتیجه نمونه؛ پس از اتصال ایجنت، امتیاز واقعی رزومه‌ات اینجا نمایش داده می‌شود."
            : "Sample result; real scores appear here once the agent is connected."
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Surface className="flex flex-col items-center gap-4 py-8">
          <ProgressRing value={87} label={isFa ? "امتیاز کلی" : "Overall"} />
          <div className="flex h-20 w-full items-end justify-center gap-2 px-6">
            {bars.map((b, i) => (
              <span
                key={i}
                className="w-6 rounded-t-md bg-primary/70"
                style={{ height: `${b}%` }}
              />
            ))}
          </div>
        </Surface>

        <Surface className="space-y-3">
          {checks.map((c) => (
            <div
              key={c.en}
              className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-sm"
            >
              <span className="font-medium">{isFa ? c.fa : c.en}</span>
              <span
                className={`flex size-6 items-center justify-center rounded-full ${
                  c.ok
                    ? "bg-primary/15 text-primary"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {c.ok ? <Check className="size-4" /> : <X className="size-4" />}
              </span>
            </div>
          ))}
        </Surface>
      </div>
    </div>
  );
}
