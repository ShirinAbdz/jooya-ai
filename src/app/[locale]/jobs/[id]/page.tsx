import Link from "next/link";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { PublicJob } from "@/components/jobs/types";
import ApplyJobForm from "@/components/jobs/ApplyJobForm";
import SaveJobButton from "@/components/jobs/SaveJobButton";

export const instant = false;

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

const labels = {
  fa: {
    back: "بازگشت به فرصت‌های شغلی",
    company: "شرکت",
    location: "موقعیت مکانی",
    workplace: "محل انجام کار",
    employment: "نوع همکاری",
    experience: "سطح تجربه",
    salary: "حقوق",
    description: "درباره موقعیت شغلی",
    requirements: "شرایط و مهارت‌های موردنیاز",
    responsibilities: "مسئولیت‌ها",
    skills: "مهارت‌ها",
    website: "وب‌سایت شرکت",
    remote: "دورکاری",
    hybrid: "هیبرید",
    onsite: "حضوری",
    full_time: "تمام‌وقت",
    part_time: "پاره‌وقت",
    contract: "قراردادی",
    internship: "کارآموزی",
    entry: "بدون سابقه",
    junior: "تازه‌کار",
    mid: "متوسط",
    senior: "ارشد",
    lead: "مدیر / سرپرست",
    hourly: "ساعتی",
    monthly: "ماهانه",
    yearly: "سالانه",
    published: "تاریخ انتشار",
    unavailable: "اطلاعات این آگهی در دسترس نیست.",
    apply: "درخواست همکاری",
    loginToApply: "برای ارسال درخواست ابتدا وارد حساب کاربری شو.",
    employerCannotApply: "حساب کارفرما امکان ارسال درخواست استخدام ندارد.",
    alreadyApplied: "درخواست شما قبلاً ثبت شده است.",
    applicationStatus: "وضعیت درخواست",
    pending: "در انتظار بررسی",
    reviewing: "در حال بررسی",
    shortlisted: "انتخاب‌شده برای مرحله بعد",
    rejected: "رد شده",
    hired: "استخدام شده",
  },
  en: {
    back: "Back to job opportunities",
    company: "Company",
    location: "Location",
    workplace: "Workplace",
    employment: "Employment type",
    experience: "Experience level",
    salary: "Salary",
    description: "About this role",
    requirements: "Requirements",
    responsibilities: "Responsibilities",
    skills: "Skills",
    website: "Company website",
    remote: "Remote",
    hybrid: "Hybrid",
    onsite: "On-site",
    full_time: "Full-time",
    part_time: "Part-time",
    contract: "Contract",
    internship: "Internship",
    entry: "Entry level",
    junior: "Junior",
    mid: "Mid-level",
    senior: "Senior",
    lead: "Lead",
    hourly: "Hourly",
    monthly: "Monthly",
    yearly: "Yearly",
    published: "Published",
    unavailable: "This job information is unavailable.",
    apply: "Apply for this job",
    loginToApply: "Please log in to apply for this job.",
    employerCannotApply: "Employer accounts cannot apply for jobs.",
    alreadyApplied: "You have already applied for this job.",
    applicationStatus: "Application status",
    pending: "Pending",
    reviewing: "Under review",
    shortlisted: "Shortlisted",
    rejected: "Rejected",
    hired: "Hired",
  },
};

function safeWebsiteUrl(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function formatSalary(job: PublicJob, locale: string) {
  if (job.salary_min === null && job.salary_max === null) {
    return null;
  }

  const currency = job.salary_currency ?? "USD";

  const formatter = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: 0,
  });

  const min = job.salary_min !== null ? formatter.format(job.salary_min) : null;

  const max = job.salary_max !== null ? formatter.format(job.salary_max) : null;

  const amount =
    min && max
      ? `${min} – ${max}`
      : min
        ? `${locale === "fa" ? "از" : "From"} ${min}`
        : `${locale === "fa" ? "تا" : "Up to"} ${max}`;

  const currencyLabel =
    currency === "IRR" ? (locale === "fa" ? "ریال" : "IRR") : currency;

  const period = job.salary_period
    ? labels[locale === "fa" ? "fa" : "en"][job.salary_period]
    : "";

  return `${amount} ${currencyLabel}${period ? ` / ${period}` : ""}`;
}

export default async function JobDetailsPage({ params }: Props) {
  const { locale, id } = await params;

  const isFa = locale === "fa";
  const t = labels[isFa ? "fa" : "en"];

  if (!["fa", "en"].includes(locale)) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("public_jobs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <main className="container mx-auto min-h-screen px-4 py-16">
        <p className="rounded-xl border border-destructive/30 p-6 text-destructive">
          {t.unavailable}
        </p>
      </main>
    );
  }

  if (!data) {
    notFound();
  }

  const job = data as PublicJob;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  let userRole: string | null = null;
  let existingApplication: { status: string } | null = null;
  let applicationCheckFailed = Boolean(authError);

  if (user && !applicationCheckFailed) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      applicationCheckFailed = true;
    } else {
      userRole = profile?.role ?? null;
    }

    if (
      userRole === "seeker" &&
      !applicationCheckFailed &&
      job.source_type === "direct"
    ) {
      const { data: application, error: applicationError } = await supabase
        .from("applications")
        .select("status")
        .eq("job_id", id)
        .eq("seeker_id", user.id)
        .maybeSingle();

      if (applicationError) {
        applicationCheckFailed = true;
      } else {
        existingApplication = application;
      }
    }
  }

  let isSaved = false;
  let saveCheckFailed = false;

  if (user && userRole === "seeker") {
    const { data: savedJob, error: savedJobError } = await supabase
      .from("saved_jobs")
      .select("job_id")
      .eq("job_id", id)
      .eq("seeker_id", user.id)
      .maybeSingle();

    if (savedJobError) {
      saveCheckFailed = true;
    } else {
      isSaved = Boolean(savedJob);
    }
  }

  const websiteUrl = safeWebsiteUrl(job.website_url);
  const isExternal = job.source_type === "external";
  const sourceUrl = safeWebsiteUrl(job.source_url);
  const workplace = job.workplace_type ? t[job.workplace_type] : null;

  const employment = job.employment_type ? t[job.employment_type] : null;

  const experience = job.experience_level
    ? (t[job.experience_level as keyof typeof t] ?? job.experience_level)
    : null;

  const salary = formatSalary(job, locale);

  const publishedDate = job.published_at ? new Date(job.published_at) : null;

  const validPublishedDate =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? new Intl.DateTimeFormat(isFa ? "fa-IR" : "en-US", {
          dateStyle: "long",
        }).format(publishedDate)
      : null;

  const sections = [
    { title: t.requirements, items: job.requirements },
    { title: t.responsibilities, items: job.responsibilities },
  ];

  return (
    <main className="container mx-auto min-h-screen max-w-5xl px-4 py-10">
      <Link
        href={`/${locale}/jobs`}
        className="mb-8 inline-flex text-sm text-primary hover:underline"
      >
        ← {t.back}
      </Link>

      <article className="space-y-8">
        <header className="rounded-3xl border bg-card p-6 shadow-sm shadow-primary/5 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl font-bold text-primary">
              {(job.company_name || job.title).charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>

              <p className="mt-2 text-muted-foreground">
                {job.company_name || t.company}
              </p>
              {isExternal ? (
                <span className="mt-3 inline-flex rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                  {isFa
                    ? `منبع آگهی: ${job.source_name || "سایت کاریابی"}`
                    : `Source: ${job.source_name || "Job board"}`}
                </span>
              ) : (
                <span className="mt-3 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
                  {isFa ? "ثبت‌شده در جویا" : "Posted on Jooya"}
                </span>
              )}
              {validPublishedDate && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {t.published}: {validPublishedDate}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <SaveJobButton
              jobId={id}
              locale={locale}
              isAuthenticated={Boolean(user)}
              canSave={userRole === "seeker"}
              initialIsSaved={isSaved}
              checkFailed={saveCheckFailed}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {job.location && (
              <span className="rounded-full bg-muted px-3 py-1.5 text-sm">
                {job.location}
              </span>
            )}

            {workplace && (
              <span className="rounded-full bg-muted px-3 py-1.5 text-sm">
                {workplace}
              </span>
            )}

            {employment && (
              <span className="rounded-full bg-muted px-3 py-1.5 text-sm">
                {employment}
              </span>
            )}

            {experience && (
              <span className="rounded-full bg-muted px-3 py-1.5 text-sm">
                {experience}
              </span>
            )}
          </div>

          {salary && (
            <div className="mt-6 border-t pt-5">
              <p className="text-sm text-muted-foreground">{t.salary}</p>
              <p className="mt-1 text-lg font-semibold">{salary}</p>
            </div>
          )}

          {websiteUrl && (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex text-sm text-primary hover:underline"
            >
              {t.website} ↗
            </a>
          )}
        </header>

        <section className="rounded-2xl border bg-card p-6 sm:p-8">
          <h2 className="mb-4 text-xl font-bold">{t.description}</h2>

          <p className="whitespace-pre-wrap leading-8 text-muted-foreground">
            {job.description}
          </p>
        </section>

        {sections.map(
          (section) =>
            section.items?.length > 0 && (
              <section
                key={section.title}
                className="rounded-2xl border bg-card p-6 sm:p-8"
              >
                <h2 className="mb-4 text-xl font-bold">{section.title}</h2>

                <ul className="list-inside list-disc space-y-3 leading-7 text-muted-foreground">
                  {section.items.map((item, index) => (
                    <li key={`${index}-${item}`}>{item}</li>
                  ))}
                </ul>
              </section>
            ),
        )}

        {job.skills?.length > 0 && (
          <section className="rounded-2xl border bg-card p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">{t.skills}</h2>

            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-2xl border bg-card p-6 sm:p-8">
          {isExternal ? (
            <>
              <h2 className="mb-5 text-xl font-bold">
                {isFa ? "مشاهده و درخواست آگهی" : "View and apply"}
              </h2>

              <p className="mb-5 text-sm leading-7 text-muted-foreground">
                {isFa
                  ? `این فرصت شغلی از ${job.source_name || "یک سایت کاریابی"} دریافت شده است. برای مشاهده جزئیات و ارسال درخواست، به سایت اصلی مراجعه کنید.`
                  : `This job was listed on ${job.source_name || "an external job board"}. Visit the original website to view details and apply.`}
              </p>

              {sourceUrl ? (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {isFa
                    ? "مشاهده آگهی در سایت اصلی"
                    : "View original job posting"}
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {isFa
                    ? "لینک اصلی این آگهی در دسترس نیست."
                    : "The original job link is unavailable."}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="mb-5 text-xl font-bold">{t.apply}</h2>

              {applicationCheckFailed ? (
                <p className="text-sm text-destructive">{t.unavailable}</p>
              ) : !user ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {t.loginToApply}
                  </p>

                  <Link
                    href={`/${locale}/login`}
                    className="inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
                  >
                    {isFa ? "ورود به حساب کاربری" : "Log in"}
                  </Link>
                </div>
              ) : userRole !== "seeker" ? (
                <p className="text-sm text-muted-foreground">
                  {t.employerCannotApply}
                </p>
              ) : existingApplication ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {t.alreadyApplied}
                  </p>

                  <div className="rounded-xl bg-primary/10 p-4">
                    <p className="text-sm font-medium">{t.applicationStatus}</p>

                    <p className="mt-2 font-semibold text-primary">
                      {t[existingApplication.status as keyof typeof t] ??
                        existingApplication.status}
                    </p>
                  </div>
                </div>
              ) : (
                <ApplyJobForm jobId={id} locale={locale} />
              )}
            </>
          )}
        </section>
      </article>
    </main>
  );
}
