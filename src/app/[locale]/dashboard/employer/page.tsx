import Link from "next/link";
import {
  BriefcaseBusiness,
  Users,
  FileText,
  UserCheck,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { connection } from "next/server";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { HiringTrend } from "@/components/dashboard/HiringTrend";
import { RelativeDate } from "@/components/shared/RelativeDate";
export const instant = false;
type Props = {
  params: Promise<{ locale: string }>;
};

export default async function EmployerDashboardPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";
  await connection();
  await requireDashboardRole(locale, "employer");

  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) return null;

  const { data: jobs, error: jobsError } = await supabase
    .from("jobs")
    .select("id, title, status, created_at, published_at")
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });

  if (jobsError) {
    return (
      <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
        {isFa
          ? "دریافت اطلاعات داشبورد با خطا مواجه شد."
          : "Failed to load dashboard data."}
      </div>
    );
  }

  const jobIds = (jobs ?? []).map((job) => job.id);

  let totalApplications = 0;
  let reviewingApplications = 0;
  let hiredApplications = 0;

  if (jobIds.length > 0) {
    const [totalResult, reviewingResult, hiredResult] = await Promise.all([
      supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .in("job_id", jobIds),

      supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .in("job_id", jobIds)
        .eq("status", "reviewing"),

      supabase
        .from("applications")
        .select("id", { count: "exact", head: true })
        .in("job_id", jobIds)
        .eq("status", "hired"),
    ]);

    if (totalResult.error || reviewingResult.error || hiredResult.error) {
      return (
        <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
          {isFa
            ? "دریافت آمار درخواست‌های استخدام با خطا مواجه شد."
            : "Failed to load application statistics."}
        </div>
      );
    }

    totalApplications = totalResult.count ?? 0;
    reviewingApplications = reviewingResult.count ?? 0;
    hiredApplications = hiredResult.count ?? 0;
  }

  const activeJobs = (jobs ?? []).filter(
    (job) => job.status === "published",
  ).length;

  const stats = [
    {
      title: isFa ? "آگهی‌های فعال" : "Active Jobs",
      value: activeJobs,
      icon: BriefcaseBusiness,
    },
    {
      title: isFa ? "کل درخواست‌ها" : "Total Applications",
      value: totalApplications,
      icon: Users,
    },
    {
      title: isFa ? "در حال بررسی" : "Under Review",
      value: reviewingApplications,
      icon: FileText,
    },
    {
      title: isFa ? "استخدام‌شده‌ها" : "Hired Candidates",
      value: hiredApplications,
      icon: UserCheck,
    },
  ];

  const statusLabels: Record<string, string> = {
    draft: isFa ? "پیش‌نویس" : "Draft",
    published: isFa ? "منتشرشده" : "Published",
    closed: isFa ? "بسته‌شده" : "Closed",
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isFa ? "داشبورد کارفرما" : "Employer Dashboard"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {isFa
              ? "وضعیت آگهی‌ها و فرایند استخدام خودت رو مدیریت کن."
              : "Manage your job posts and hiring process."}
          </p>
        </div>

        <Link
          href={`/${locale}/dashboard/employer/jobs/new`}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-md shadow-primary/30 hover:opacity-90"
        >
          <Plus className="size-4" />
          {isFa ? "ایجاد آگهی جدید" : "Create New Job"}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-2xl border bg-card p-6 shadow-sm shadow-primary/5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.title}</p>

                <Icon className="text-primary" size={20} />
              </div>

              <p className="mt-4 text-3xl font-bold tabular-nums">
                {stat.value.toLocaleString(isFa ? "fa-IR" : "en-US")}
              </p>
            </div>
          );
        })}
      </div>

      <HiringTrend isFa={isFa} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {isFa ? "آخرین آگهی‌های شغلی" : "Recent Job Listings"}
          </h2>

          <Link
            href={`/${locale}/dashboard/employer/jobs`}
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            {isFa ? "مشاهده همه" : "View All"}
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        {!jobs || jobs.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <BriefcaseBusiness className="mx-auto mb-3 size-8 text-muted-foreground" />

            <p className="font-medium">
              {isFa ? "هنوز آگهی‌ای ثبت نکرده‌ای." : "No job listings yet."}
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              {isFa
                ? "اولین آگهی شغلی خودت رو ایجاد کن."
                : "Create your first job listing."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.slice(0, 5).map((job) => (
              <div
                key={job.id}
                className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm shadow-primary/5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h3 className="font-medium">{job.title}</h3>

                  <p className="mt-1 text-xs text-muted-foreground">
                    <RelativeDate
                      value={job.published_at ?? job.created_at}
                      locale={locale}
                      exactDate={new Date(
                        job.published_at ?? job.created_at,
                      ).toLocaleDateString(isFa ? "fa-IR" : "en-US")}
                    />
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      job.status === "published"
                        ? "bg-green-500/10 text-green-600"
                        : job.status === "closed"
                          ? "bg-muted text-muted-foreground"
                          : "bg-yellow-500/10 text-yellow-600"
                    }`}
                  >
                    {statusLabels[job.status] ?? job.status}
                  </span>

                  <Link
                    href={`/${locale}/dashboard/employer/jobs/${job.id}/applicants`}
                    className="text-sm text-primary hover:underline"
                  >
                    {isFa ? "متقاضیان" : "Applicants"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
