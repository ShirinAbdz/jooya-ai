import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, MapPin, UserRound } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import ApplicationStatusSelect from "@/components/dashboard/ApplicationStatusSelect";
import { ApplicantResume } from "@/components/dashboard/ApplicantResume";
import { ParsedResume } from "@/lib/ai/schemas";
import { RelativeDate } from "@/components/shared/RelativeDate";

export const instant = false;

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

// const statusLabels: Record<string, { fa: string; en: string }> = {
//   pending: { fa: "در انتظار بررسی", en: "Pending" },
//   reviewing: { fa: "در حال بررسی", en: "Reviewing" },
//   shortlisted: { fa: "منتخب اولیه", en: "Shortlisted" },
//   rejected: { fa: "رد شده", en: "Rejected" },
//   hired: { fa: "استخدام شده", en: "Hired" },
// };

export default async function JobApplicantsPage({ params }: Props) {
  const { locale, id } = await params;
  const isFa = locale === "fa";

  await requireDashboardRole(locale, "employer");

  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) return null;

  // بررسی مالکیت آگهی
  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .select("id, title")
    .eq("id", id)
    .eq("employer_id", user.id)
    .maybeSingle();

  if (jobError || !job) {
    notFound();
  }

  // دریافت درخواست‌های این آگهی
  const { data: applications, error: applicationsError } = await supabase
    .from("applications")
    .select(
      "id, seeker_id, cover_letter, status, created_at, resume_path, resume_name, resume_parsed",
    )
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  if (applicationsError) {
    return (
      <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
        {isFa
          ? "دریافت درخواست‌های همکاری با خطا مواجه شد."
          : "Could not load job applications."}
      </div>
    );
  }

  const seekerIds = [
    ...new Set(
      (applications ?? []).map((application) => application.seeker_id),
    ),
  ];

  // دریافت اطلاعات حساب کارجویان
  const [profilesResult, seekerProfilesResult] =
    seekerIds.length > 0
      ? await Promise.all([
          supabase.from("profiles").select("id, full_name").in("id", seekerIds),
          supabase
            .from("seeker_profiles")
            .select(
              "id, headline, bio, location, skills, experience_years, education, linkedin_url, github_url, portfolio_url",
            )
            .in("id", seekerIds),
        ])
      : [
          { data: [], error: null },
          { data: [], error: null },
        ];

  if (profilesResult.error || seekerProfilesResult.error) {
    return (
      <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
        {isFa
          ? "دریافت اطلاعات پروفایل متقاضیان با خطا مواجه شد."
          : "Could not load applicant profiles."}
      </div>
    );
  }

  const profilesById = new Map(
    (profilesResult.data ?? []).map((profile) => [profile.id, profile]),
  );

  const seekerProfilesById = new Map(
    (seekerProfilesResult.data ?? []).map((profile) => [profile.id, profile]),
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link
          href={`/${locale}/dashboard/employer/jobs`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          {isFa ? "بازگشت به آگهی‌ها" : "Back to job listings"}
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <BriefcaseBusiness className="size-7 text-primary" />

          <div>
            <h1 className="text-2xl font-bold">
              {isFa ? "متقاضیان آگهی" : "Job Applicants"}
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">{job.title}</p>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {isFa
            ? `${applications?.length ?? 0} درخواست ثبت‌شده`
            : `${applications?.length ?? 0} application(s)`}
        </p>
      </div>

      {!applications || applications.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <UserRound className="mx-auto mb-4 size-10 text-muted-foreground" />

          <h2 className="font-semibold">
            {isFa ? "هنوز درخواستی ثبت نشده است." : "No applications yet."}
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {isFa
              ? "وقتی کارجویان برای این آگهی درخواست بفرستند، اینجا نمایش داده می‌شوند."
              : "Applications for this job will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((application) => {
            const profile = profilesById.get(application.seeker_id);
            const seeker = seekerProfilesById.get(application.seeker_id);

            return (
              <article
                key={application.id}
                className="space-y-5 rounded-xl border bg-card p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-bold">
                      {profile?.full_name ||
                        (isFa ? "نام ثبت نشده" : "Name not provided")}
                    </h2>

                    {seeker?.headline && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {seeker.headline}
                      </p>
                    )}

                    {seeker?.location && (
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-4" />
                        {seeker.location}
                      </p>
                    )}
                  </div>

                  <ApplicationStatusSelect
                    applicationId={application.id}
                    initialStatus={application.status}
                    locale={locale}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {seeker?.experience_years != null && (
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {isFa ? "سابقه کاری" : "Experience"}
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {seeker.experience_years} {isFa ? "سال" : "years"}
                      </p>
                    </div>
                  )}

                  {seeker?.education && (
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {isFa ? "تحصیلات" : "Education"}
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {seeker.education}
                      </p>
                    </div>
                  )}
                </div>

                {seeker?.skills && seeker.skills.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-medium">
                      {isFa ? "مهارت‌ها" : "Skills"}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {seeker.skills.map((skill: string) => (
                        <span
                          key={skill}
                          className="rounded-full bg-muted px-3 py-1 text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {seeker?.bio && (
                  <div>
                    <p className="mb-2 text-sm font-medium">
                      {isFa ? "درباره کارجو" : "About"}
                    </p>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                      {seeker.bio}
                    </p>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-sm font-medium">
                    {isFa ? "نامه معرفی" : "Cover Letter"}
                  </p>

                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-7">
                      {application.cover_letter ||
                        (isFa
                          ? "متنی برای معرفی ارسال نشده است."
                          : "No cover letter provided.")}
                    </p>
                  </div>
                </div>

                {application.resume_path && (
                  <div>
                    <p className="mb-2 text-sm font-medium">
                      {isFa ? "رزومه ارسال‌شده" : "Submitted resume"}
                    </p>

                    <ApplicantResume
                      applicationId={application.id}
                      fileName={application.resume_name}
                      parsed={
                        ParsedResume.safeParse(application.resume_parsed).data ?? null
                      }
                      locale={locale}
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-3 border-t pt-4">
                  {seeker?.linkedin_url && (
                    <a
                      href={seeker.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      LinkedIn
                    </a>
                  )}

                  {seeker?.github_url && (
                    <a
                      href={seeker.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      GitHub
                    </a>
                  )}

                  {seeker?.portfolio_url && (
                    <a
                      href={seeker.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      {isFa ? "نمونه‌کار" : "Portfolio"}
                    </a>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  {isFa ? "زمان ارسال درخواست: " : "Applied: "}
                  <RelativeDate
                    value={application.created_at}
                    locale={locale}
                    exactDate={new Date(
                      application.created_at,
                    ).toLocaleDateString(
                      isFa ? "fa-IR" : "en-US",
                    )}
                  />
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
