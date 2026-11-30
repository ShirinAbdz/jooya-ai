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

  const workplaceOptions = [
    { value: "all", label: isFa ? "همه" : "All" },
    { value: "remote", label: isFa ? "دورکاری" : "Remote" },
    { value: "hybrid", label: isFa ? "هیبرید" : "Hybrid" },
    { value: "onsite", label: isFa ? "حضوری" : "On-site" },
  ];

  const employmentOptions = [
    { value: "all", label: isFa ? "همه" : "All" },
    { value: "full_time", label: isFa ? "تمام‌وقت" : "Full-time" },
    { value: "part_time", label: isFa ? "پاره‌وقت" : "Part-time" },
    { value: "contract", label: isFa ? "قراردادی" : "Contract" },
    { value: "internship", label: isFa ? "کارآموزی" : "Internship" },
  ];

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute inset-s-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={
            isFa
              ? "عنوان شغل، مهارت یا شرکت..."
              : "Job title, skill, or company..."
          }
          className="h-12 rounded-full ps-11"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {workplaceOptions.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => setWorkplaceType(o.value)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              workplaceType === o.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit space-y-6 rounded-2xl border bg-card p-5 shadow-sm shadow-primary/5">
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">
              {isFa ? "نوع همکاری" : "Employment type"}
            </legend>
            <div className="space-y-2.5">
              {employmentOptions.map((o) => (
                <label
                  key={o.value}
                  className="flex cursor-pointer items-center gap-2.5 text-sm"
                >
                  <input
                    type="radio"
                    name="employment"
                    checked={employmentType === o.value}
                    onChange={() => setEmploymentType(o.value)}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        </aside>

        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {isFa
              ? `${filteredJobs.length} آگهی پیدا شد`
              : `${filteredJobs.length} jobs found`}
          </div>

          {filteredJobs.length > 0 ? (
            <div className="grid gap-4">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed py-16 text-center">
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
      </div>
    </div>
  );
}
