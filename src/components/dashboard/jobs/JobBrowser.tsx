"use client";

import { useMemo, useState } from "react";
import JobCard, { type PublicJob } from "./JobCard";

type Props = {
  jobs: PublicJob[];
  locale: string;
};

export default function JobBrowser({ jobs, locale }: Props) {
  const isFa = locale === "fa";

  const [search, setSearch] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [employment, setEmployment] = useState("");

  const filteredJobs = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company_name ?? "",
        job.description,
        job.location ?? "",
        ...(job.skills ?? []),
      ]
        .join(" ")
        .toLocaleLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesWorkplace = !workplace || job.workplace_type === workplace;

      const matchesEmployment =
        !employment || job.employment_type === employment;

      return matchesSearch && matchesWorkplace && matchesEmployment;
    });
  }, [jobs, search, workplace, employment]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={
            isFa
              ? "جست‌وجوی عنوان، شرکت یا مهارت..."
              : "Search title, company or skill..."
          }
          className="h-11 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-1"
        />

        <select
          value={workplace}
          onChange={(event) => setWorkplace(event.target.value)}
          className="h-11 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="">
            {isFa ? "همه محل‌های کار" : "All workplaces"}
          </option>
          <option value="remote">{isFa ? "دورکاری" : "Remote"}</option>
          <option value="hybrid">{isFa ? "هیبرید" : "Hybrid"}</option>
          <option value="onsite">{isFa ? "حضوری" : "On-site"}</option>
        </select>

        <select
          value={employment}
          onChange={(event) => setEmployment(event.target.value)}
          className="h-11 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="">
            {isFa ? "همه انواع همکاری" : "All employment types"}
          </option>
          <option value="full_time">{isFa ? "تمام‌وقت" : "Full-time"}</option>
          <option value="part_time">{isFa ? "پاره‌وقت" : "Part-time"}</option>
          <option value="contract">{isFa ? "قراردادی" : "Contract"}</option>
          <option value="internship">{isFa ? "کارآموزی" : "Internship"}</option>
        </select>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {isFa
            ? `${filteredJobs.length} آگهی پیدا شد`
            : `${filteredJobs.length} jobs found`}
        </p>

        {(search || workplace || employment) && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setWorkplace("");
              setEmployment("");
            }}
            className="text-sm text-primary hover:underline"
          >
            {isFa ? "پاک کردن فیلترها" : "Clear filters"}
          </button>
        )}
      </div>

      {filteredJobs.length > 0 ? (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">
            {isFa ? "آگهی‌ای پیدا نشد" : "No jobs found"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {isFa
              ? "عبارت جست‌وجو یا فیلترها را تغییر دهید."
              : "Try changing your search or filters."}
          </p>
        </div>
      )}
    </div>
  );
}
