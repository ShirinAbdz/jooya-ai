import { connection } from "next/server";
import { MapPin, Search } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { PageTitle, Surface } from "@/components/shared/Surface";
import { sampleCandidates } from "@/lib/sample/data";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

// TODO: query seeker_profiles / use the candidate-finder agent.
export default async function CandidatesPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "employer");
  const isFa = locale === "fa";
  const k = isFa ? "fa" : "en";
  const fmt = new Intl.NumberFormat(isFa ? "fa-IR" : "en-US");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageTitle
        title={isFa ? "کاندیداهای مناسب برای آگهی" : "Candidates for your jobs"}
        subtitle={
          isFa
            ? "نتایج نمونه؛ پس از اتصال ایجنت، کاندیداهای واقعی اینجا نمایش داده می‌شوند."
            : "Sample results; real candidates appear once the agent is connected."
        }
      />

      <div className="relative">
        <Search className="absolute inset-s-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder={isFa ? "جستجو با مهارت یا عنوان..." : "Search by skill or title..."}
          className="h-12 w-full rounded-full border bg-card ps-11 pe-4 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <div className="space-y-3">
        {sampleCandidates.map((c) => (
          <Surface key={c.name.en} className="flex flex-wrap items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {c.name[k].charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">{c.name[k]}</h2>
              <p className="text-sm text-muted-foreground" dir="ltr">
                {c.role}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {c.city[k]}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.skills.map((s) => (
                  <span key={s} className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="text-lg font-bold text-primary">
                {fmt.format(c.match)}
                {isFa ? "٪" : "%"}
              </span>
              <button
                type="button"
                className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                {isFa ? "مشاهده پروفایل" : "View profile"}
              </button>
            </div>
          </Surface>
        ))}
      </div>
    </div>
  );
}
