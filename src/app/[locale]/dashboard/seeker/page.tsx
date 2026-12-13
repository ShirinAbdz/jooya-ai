import Link from "next/link";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import {
  FileText,
  BriefcaseBusiness,
  Bookmark,
  UserRound,
  Bot,
  ArrowLeft,
} from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";

export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SeekerDashboardPage({ params }: Props) {
  const { locale } = await params;

  await connection();
  await requireDashboardRole(locale, "seeker");

  const t = await getTranslations("SeekerDashboard");
  const isRTL = locale === "fa";
  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) return null;

  // Real numbers from the database. RLS returns only this user's own rows.
  const [resumesResult, applicationsResult, savedResult, profileResult] =
    await Promise.all([
      supabase
        .from("resumes")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .eq("seeker_id", user.id),
      supabase
        .from("saved_jobs")
        .select("job_id", { count: "exact", head: true })
        .eq("seeker_id", user.id),
      supabase
        .from("seeker_profiles")
        .select("headline, bio, location, skills, education, experience_years")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

  if (
    resumesResult.error ||
    applicationsResult.error ||
    savedResult.error ||
    profileResult.error
  ) {
    return (
      <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
        {t("loadFailed")}
      </div>
    );
  }

  const resumesCount = resumesResult.count ?? 0;
  const applicationsCount = applicationsResult.count ?? 0;
  const savedCount = savedResult.count ?? 0;
  const seeker = profileResult.data;

  // Profile completion = how many of these 7 items are filled in.
  const checks = [
    Boolean(seeker?.headline?.trim()),
    Boolean(seeker?.bio?.trim()),
    Boolean(seeker?.location?.trim()),
    (seeker?.skills?.length ?? 0) > 0,
    Boolean(seeker?.education?.trim()),
    seeker?.experience_years != null,
    resumesCount > 0,
  ];
  const completion = Math.round(
    (100 * checks.filter(Boolean).length) / checks.length,
  );

  const numberFormatter = new Intl.NumberFormat(isRTL ? "fa-IR" : "en-US");

  const stats = [
    { title: t("stats.resumes"), value: numberFormatter.format(resumesCount), icon: FileText },
    { title: t("stats.applications"), value: numberFormatter.format(applicationsCount), icon: BriefcaseBusiness },
    { title: t("stats.saved"), value: numberFormatter.format(savedCount), icon: Bookmark },
    {
      title: t("stats.completion"),
      value: new Intl.NumberFormat(isRTL ? "fa-IR" : "en-US", {
        style: "percent",
      }).format(completion / 100),
      icon: UserRound,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold">{t("title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-xl border bg-card p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <Icon className="text-primary" size={20} />
              </div>

              <p className="mt-4 text-3xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={`/${locale}/dashboard/seeker/saved-jobs`}
          className="flex items-center justify-between rounded-xl border bg-card p-6 transition-colors hover:bg-accent"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Bookmark className="text-primary" size={24} />
            </div>

            <div>
              <h3 className="font-semibold">{t("savedJobs.title")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("savedJobs.description")}
              </p>
            </div>
          </div>

          <ArrowLeft size={20} className={isRTL ? "" : "rotate-180"} />
        </Link>

        <Link
          href={`/${locale}/dashboard/seeker/agents`}
          className="flex items-center justify-between rounded-xl border bg-card p-6 transition-colors hover:bg-accent"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Bot className="text-primary" size={24} />
            </div>

            <div>
              <h3 className="font-semibold">{t("agents.title")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("agents.description")}
              </p>
            </div>
          </div>

          <ArrowLeft size={20} className={isRTL ? "" : "rotate-180"} />
        </Link>
      </div>

      {resumesCount === 0 && (
        <div className="rounded-xl border bg-card p-6">
          <h3 className="font-semibold">{t("getStarted.title")}</h3>

          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {t("getStarted.description")}
          </p>

          <Link
            href={`/${locale}/dashboard/seeker/resumes`}
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {t("getStarted.cta")}
          </Link>
        </div>
      )}
    </div>
  );
}
