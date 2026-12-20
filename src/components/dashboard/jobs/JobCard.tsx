import Link from "next/link";
import {
  BriefcaseBusiness,
  MapPin,
  Building2,
  CalendarDays,
  Laptop,
} from "lucide-react";
import { RelativeDate } from "@/components/shared/RelativeDate";

export type PublicJob = {
  id: string;
  title: string;
  description: string;
  requirements: string[] | null;
  responsibilities: string[] | null;
  skills: string[] | null;
  location: string | null;
  workplace_type: string | null;
  employment_type: string | null;
  experience_level: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_period: string | null;
  published_at: string | null;
  created_at: string;
  company_name: string | null;
  industry: string | null;
  logo_url: string | null;
  website_url: string | null;
  company_location: string | null;
  source_type: "direct" | "external";
  source_name: string | null;
  source_job_id: string | null;
  source_url: string | null;
};
type Props = {
  job: PublicJob;
  locale: string;
};

export default function JobCard({ job, locale }: Props) {
  const isFa = locale === "fa";
  const isExternal = job.source_type === "external";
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

  const date = job.published_at ?? job.created_at;

  return (
    <article className="rounded-xl border bg-card p-5 transition-colors hover:border-primary/40">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
              {job.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={job.logo_url}
                  alt={job.company_name ?? ""}
                  className="size-full object-cover"
                />
              ) : (
                <Building2 className="size-5 text-muted-foreground" />
              )}
            </div>

            <div className="min-w-0">
              <h2 className="truncate font-semibold">{job.title}</h2>
              <p className="text-sm text-muted-foreground">
                {job.company_name || (isFa ? "شرکت ثبت‌نشده" : "Company")}
              </p>
              <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {isExternal
                  ? isFa
                    ? `منبع: ${job.source_name || "سایت کاریابی"}`
                    : `Source: ${job.source_name || "Job board"}`
                  : isFa
                    ? "ثبت‌شده در جویا"
                    : "Posted on Jooya"}
              </span>
            </div>
          </div>

          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
            {job.description}
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {job.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {job.location}
              </span>
            )}

            {job.workplace_type && (
              <span className="inline-flex items-center gap-1.5">
                <Laptop className="size-3.5" />
                {workplaceLabels[job.workplace_type] ?? job.workplace_type}
              </span>
            )}

            {job.employment_type && (
              <span className="inline-flex items-center gap-1.5">
                <BriefcaseBusiness className="size-3.5" />
                {employmentLabels[job.employment_type] ?? job.employment_type}
              </span>
            )}

            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              <RelativeDate
                value={date}
                locale={locale}
                exactDate={new Date(date).toLocaleDateString(
                  isFa ? "fa-IR" : "en-US",
                )}
              />
            </span>
          </div>

          {job.skills && job.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {job.skills.slice(0, 5).map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-muted px-2 py-1 text-xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/${locale}/jobs/${job.id}`}
          className="inline-flex shrink-0 items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          {isFa ? "مشاهده جزئیات" : "View Details"}
        </Link>
      </div>
    </article>
  );
}
