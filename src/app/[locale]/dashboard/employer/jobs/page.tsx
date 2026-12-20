import Link from "next/link";
import {
  Plus,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Pencil,
  Users,
} from "lucide-react";
import { connection } from "next/server";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { RelativeDate } from "@/components/shared/RelativeDate";
import { CloseJobButton } from "@/components/dashboard/jobs/CloseJobButton";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function EmployerJobsPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";
  await connection();
  await requireDashboardRole(locale, "employer");

  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) return null;

  const { data: jobs, error } = await supabase
    .from("jobs")
    .select(
      "id, title, status, location, workplace_type, employment_type, created_at, published_at",
    )
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });

  const statusLabels: Record<string, string> = {
    draft: isFa ? "پیش‌نویس" : "Draft",
    published: isFa ? "منتشرشده" : "Published",
    closed: isFa ? "بسته‌شده" : "Closed",
  };

  const workplaceLabels: Record<string, string> = {
    remote: isFa ? "دورکاری" : "Remote",
    hybrid: isFa ? "هیبرید" : "Hybrid",
    onsite: isFa ? "حضوری" : "On-site",
  };

  const employmentLabels: Record<string, string> = {
    full_time: isFa ? "تمام‌وقت" : "Full-time",
    part_time: isFa ? "پاره‌وقت" : "Part-time",
    contract: isFa ? "قراردادی" : "Contract",
    internship: isFa ? "کارآموزی" : "Internship",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isFa ? "آگهی‌های شغلی من" : "My Job Listings"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {isFa
              ? "آگهی‌های شغلی شرکت خود را مدیریت کنید."
              : "Create and manage your company's job listings."}
          </p>
        </div>

        <Link
          href={`/${locale}/dashboard/employer/jobs/new`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-4" />
          {isFa ? "ایجاد آگهی جدید" : "Create New Job"}
        </Link>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
          {isFa
            ? "دریافت آگهی‌ها با خطا مواجه شد. لطفاً دوباره تلاش کنید."
            : "Failed to load job listings. Please try again."}
        </div>
      ) : !jobs || jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
            <BriefcaseBusiness className="size-6 text-muted-foreground" />
          </div>

          <h2 className="text-lg font-semibold">
            {isFa ? "هنوز آگهی‌ای ثبت نکرده‌اید" : "No job listings yet"}
          </h2>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {isFa
              ? "اولین آگهی شغلی خود را ایجاد کنید تا بتوانید متقاضی جذب کنید."
              : "Create your first job listing to start receiving applications."}
          </p>

          <Link
            href={`/${locale}/dashboard/employer/jobs/new`}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="size-4" />
            {isFa ? "ایجاد اولین آگهی" : "Create Your First Job"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {isFa
              ? `${jobs.length} آگهی ثبت‌شده`
              : `${jobs.length} job listing${jobs.length === 1 ? "" : "s"}`}
          </p>

          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-3">
                  <h2 className="text-lg font-semibold">{job.title}</h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    {job.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4" />
                        {job.location}
                      </span>
                    )}

                    {job.workplace_type && (
                      <span>
                        {workplaceLabels[job.workplace_type] ??
                          job.workplace_type}
                      </span>
                    )}

                    {job.employment_type && (
                      <span>
                        {employmentLabels[job.employment_type] ??
                          job.employment_type}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-4" />
                      <RelativeDate
                        value={job.published_at ?? job.created_at}
                        locale={locale}
                        exactDate={new Date(
                          job.published_at ?? job.created_at,
                        ).toLocaleDateString(isFa ? "fa-IR" : "en-US")}
                      />
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${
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
                    className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    <Users className="size-4" />
                    {isFa ? "مشاهده متقاضیان" : "View Applicants"}
                  </Link>

                  <Link
                    href={`/${locale}/dashboard/employer/jobs/${job.id}/edit`}
                    className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    <Pencil className="size-4" />
                    {isFa ? "ویرایش" : "Edit"}
                  </Link>

                  {job.status !== "closed" && (
                    <CloseJobButton jobId={job.id} />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
