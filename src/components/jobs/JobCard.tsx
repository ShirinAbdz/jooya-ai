import { BriefcaseBusiness, MapPin, Clock3, Building2 } from "lucide-react";
import Link from "next/link";
import type { PublicJob } from "./types";

type Props = {
  job: PublicJob;
  locale: string;
};

const workplaceLabels = {
  remote: { fa: "دورکاری", en: "Remote" },
  hybrid: { fa: "هیبرید", en: "Hybrid" },
  onsite: { fa: "حضوری", en: "On-site" },
};

const employmentLabels = {
  full_time: { fa: "تمام‌وقت", en: "Full-time" },
  part_time: { fa: "پاره‌وقت", en: "Part-time" },
  contract: { fa: "قراردادی", en: "Contract" },
  internship: { fa: "کارآموزی", en: "Internship" },
};

const experienceLabels: Record<string, { fa: string; en: string }> = {
  entry: { fa: "بدون سابقه", en: "Entry level" },
  junior: { fa: "جونیور", en: "Junior" },
  mid: { fa: "متوسط", en: "Mid-level" },
  senior: { fa: "سینیور", en: "Senior" },
  lead: { fa: "لید", en: "Lead" },
};

export default function JobCard({ job, locale }: Props) {
  const isFa = locale === "fa";
  const isExternal = job.source_type === "external";
  const salary = (() => {
    if (job.salary_min == null && job.salary_max == null) return null;

    const currency = job.salary_currency ?? "USD";
    const formatter = new Intl.NumberFormat(isFa ? "fa-IR" : "en-US");

    const min =
      job.salary_min != null ? formatter.format(job.salary_min) : null;
    const max =
      job.salary_max != null ? formatter.format(job.salary_max) : null;

    const amount = min && max ? `${min} - ${max}` : (min ?? max);

    const currencyLabel =
      currency === "IRR" ? (isFa ? "ریال" : "IRR") : currency;

    const periodLabels = {
      hourly: isFa ? "ساعتی" : "hourly",
      monthly: isFa ? "ماهانه" : "monthly",
      yearly: isFa ? "سالانه" : "yearly",
    };

    const period = job.salary_period
      ? ` / ${periodLabels[job.salary_period]}`
      : "";

    return `${amount} ${currencyLabel}${period}`;
  })();

  const workplace = job.workplace_type
    ? workplaceLabels[job.workplace_type]?.[isFa ? "fa" : "en"]
    : null;

  const employment = job.employment_type
    ? employmentLabels[job.employment_type]?.[isFa ? "fa" : "en"]
    : null;

  const experience = job.experience_level
    ? experienceLabels[job.experience_level]?.[isFa ? "fa" : "en"]
    : null;

  const publishedDate = job.published_at
    ? new Intl.DateTimeFormat(isFa ? "fa-IR" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(new Date(job.published_at))
    : null;

  return (
    <article className="rounded-2xl border bg-card p-5 shadow-sm shadow-primary/5 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10">
          {job.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={job.logo_url}
              alt={job.company_name ?? "Company logo"}
              className="size-full object-cover"
            />
          ) : (
            <Building2 className="size-6 text-muted-foreground" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold leading-6">
            <Link
              href={`/${locale}/jobs/${job.id}`}
              className="transition-colors hover:text-primary hover:underline"
            >
              {job.title}
            </Link>
          </h2>{" "}
          <p className="mt-1 text-sm text-muted-foreground">
            {job.company_name}
          </p>
          <div className="mt-2">
            {isExternal ? (
              <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {isFa
                  ? `منبع: ${job.source_name || "سایت کاریابی"}`
                  : `Source: ${job.source_name || "Job board"}`}
              </span>
            ) : (
              <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
                {isFa ? "ثبت‌شده در جویا" : "Posted on Jooya"}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        {job.location && (
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4" />
            {job.location}
          </span>
        )}

        {employment && (
          <span className="flex items-center gap-1.5">
            <BriefcaseBusiness className="size-4" />
            {employment}
          </span>
        )}

        {workplace && (
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-4" />
            {workplace}
          </span>
        )}
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-7 text-muted-foreground">
        {job.description}
      </p>

      {job.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {job.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 5 && (
            <span className="rounded-full bg-accent px-3 py-1 text-xs text-accent-foreground">
              +{job.skills.length - 5}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
        <div className="flex flex-wrap gap-2">
          {experience && <span>{experience}</span>}
          {experience && publishedDate && <span>·</span>}
          {publishedDate && <span>{publishedDate}</span>}
        </div>

        {salary && (
          <span className="font-medium text-foreground">{salary}</span>
        )}
      </div>
      <div className="mt-5 border-t pt-4">
        <Link
          href={`/${locale}/jobs/${job.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          {isExternal
            ? isFa
              ? "مشاهده جزئیات آگهی"
              : "View job details"
            : isFa
              ? "مشاهده جزئیات و درخواست همکاری"
              : "View details and apply"}
        </Link>
      </div>
    </article>
  );
}
