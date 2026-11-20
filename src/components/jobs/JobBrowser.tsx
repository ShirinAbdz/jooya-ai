"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import JobCard from "./JobCard";
import type { PublicJob } from "./types";

type Props = {
  jobs: PublicJob[];
  locale: string;
};

export default function JobBrowser({ jobs, locale }: Props) {
  const isFa = locale === "fa";

  const [search, setSearch] = useState("");
  const [workplaceType, setWorkplaceType] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale);

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company_name ?? "",
        job.description,
        job.location ?? "",
        job.source_name ?? "",
        ...(job.skills ?? []),
      ]
        .join(" ")
        .toLocaleLowerCase(locale);

      const matchesSearch = !query || searchableText.includes(query);

      const matchesWorkplace =
        workplaceType === "all" || job.workplace_type === workplaceType;

      const matchesEmployment =
        employmentType === "all" || job.employment_type === employmentType;

      return matchesSearch && matchesWorkplace && matchesEmployment;
    });
  }, [jobs, search, workplaceType, employmentType, locale]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="relative md:col-span-1">
          <Search className="absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isFa
                ? "عنوان شغل، مهارت یا شرکت..."
                : "Job title, skill, or company..."
            }
            className="ps-9"
          />
        </div>

        <select
          value={workplaceType}
          onChange={(event) => setWorkplaceType(event.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="all">
            {isFa ? "همه روش‌های کاری" : "All workplace types"}
          </option>
          <option value="remote">{isFa ? "دورکاری" : "Remote"}</option>
          <option value="hybrid">{isFa ? "ترکیبی" : "Hybrid"}</option>
          <option value="onsite">{isFa ? "حضوری" : "On-site"}</option>
        </select>

        <select
          value={employmentType}
          onChange={(event) => setEmploymentType(event.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="all">
            {isFa ? "همه انواع استخدام" : "All employment types"}
          </option>
          <option value="full_time">{isFa ? "تمام‌وقت" : "Full-time"}</option>
          <option value="part_time">{isFa ? "پاره‌وقت" : "Part-time"}</option>
          <option value="contract">{isFa ? "قراردادی" : "Contract"}</option>
          <option value="internship">{isFa ? "کارآموزی" : "Internship"}</option>
        </select>
      </div>

      <div className="text-sm text-muted-foreground">
        {isFa
          ? `${filteredJobs.length} آگهی پیدا شد`
          : `${filteredJobs.length} jobs found`}
      </div>

      {filteredJobs.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <Search className="mx-auto size-8 text-muted-foreground" />

          <p className="mt-3 font-medium">
            {isFa ? "آگهی‌ای پیدا نشد" : "No jobs found"}
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            {isFa
              ? "عبارت جست‌وجو یا فیلترها رو تغییر بده."
              : "Try changing your search or filters."}
          </p>
        </div>
      )}
    </div>
  );
}
