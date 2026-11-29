import Link from "next/link";
// import { connection } from "next/server";
import { Bookmark, BriefcaseBusiness, MapPin } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import type { PublicJob } from "@/components/jobs/types";
export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SavedJobsPage({ params }: Props) {
  const { locale } = await params;

  //   await connection();
  await requireDashboardRole(locale, "seeker");

  const isFa = locale === "fa";
  const supabase = await createClient();

  const { data: savedJobs, error: savedError } = await supabase
    .from("saved_jobs")
    .select("job_id, created_at")
    .order("created_at", { ascending: false });

  if (savedError) {
    return (
      <div className="rounded-xl border border-destructive/30 p-6 text-destructive">
        {isFa
          ? "دریافت آگهی‌های ذخیره‌شده با خطا مواجه شد."
          : "Could not load saved jobs."}
      </div>
    );
  }

  const jobIds = savedJobs?.map((item) => item.job_id) ?? [];

  let jobs: PublicJob[] = [];

  if (jobIds.length > 0) {
    const { data, error } = await supabase
      .from("public_jobs")
      .select("*")
      .in("id", jobIds);

    if (error) {
      return (
        <div className="rounded-xl border border-destructive/30 p-6 text-destructive">
          {isFa
            ? "دریافت اطلاعات آگهی‌ها با خطا مواجه شد."
            : "Could not load job information."}
        </div>
      );
    }

    const fetchedJobs = (data ?? []) as PublicJob[];
    const jobsById = new Map(fetchedJobs.map((job) => [job.id, job]));

    jobs = jobIds
      .map((id) => jobsById.get(id))
      .filter((job): job is PublicJob => Boolean(job));
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <Bookmark className="text-primary" size={26} />
          <h1 className="text-2xl font-bold">
            {isFa ? "آگهی‌های ذخیره‌شده" : "Saved Jobs"}
          </h1>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          {isFa
            ? `تعداد ${jobs.length} آگهی ذخیره‌شده`
            : `${jobs.length} saved job${jobs.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-xl border bg-card px-6 py-14 text-center">
          <Bookmark size={40} className="mx-auto mb-4 text-muted-foreground" />

          <h2 className="text-lg font-semibold">
            {isFa
              ? "هنوز آگهی‌ای ذخیره نکرده‌ای."
              : "You haven't saved any jobs yet."}
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {isFa
              ? "آگهی‌های موردعلاقه‌ات رو ذخیره کن تا بعداً راحت‌تر پیداشون کنی."
              : "Save jobs you're interested in to find them easily later."}
          </p>

          <Link
            href={`/${locale}/jobs`}
            className="mt-6 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {isFa ? "مشاهده فرصت‌های شغلی" : "Browse Jobs"}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/${locale}/jobs/${job.id}`}
              className="group rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold transition-colors group-hover:text-primary">
                    {job.title}
                  </h2>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {job.company_name ??
                      (isFa ? "شرکت نامشخص" : "Unknown company")}
                  </p>
                  <span className="mt-2 inline-flex rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                    {job.source_type === "external"
                      ? isFa
                        ? `منبع: ${job.source_name || "سایت کاریابی"}`
                        : `Source: ${job.source_name || "Job board"}`
                      : isFa
                        ? "ثبت‌شده در جویا"
                        : "Posted on Jooya"}
                  </span>
                </div>

                <BriefcaseBusiness
                  size={22}
                  className="shrink-0 text-primary"
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
                {job.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={15} />
                    {job.location}
                  </span>
                )}

                {job.workplace_type && (
                  <span>
                    {job.workplace_type === "remote"
                      ? isFa
                        ? "دورکاری"
                        : "Remote"
                      : job.workplace_type === "hybrid"
                        ? isFa
                          ? "هیبرید"
                          : "Hybrid"
                        : isFa
                          ? "حضوری"
                          : "On-site"}
                  </span>
                )}

                {job.employment_type && (
                  <span>
                    {job.employment_type === "full_time"
                      ? isFa
                        ? "تمام‌وقت"
                        : "Full-time"
                      : job.employment_type === "part_time"
                        ? isFa
                          ? "پاره‌وقت"
                          : "Part-time"
                        : job.employment_type === "contract"
                          ? isFa
                            ? "قراردادی"
                            : "Contract"
                          : isFa
                            ? "کارآموزی"
                            : "Internship"}
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm font-medium text-primary">
                {isFa ? "مشاهده جزئیات آگهی ←" : "View job details →"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
