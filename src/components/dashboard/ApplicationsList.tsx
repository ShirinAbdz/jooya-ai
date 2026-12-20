"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { RelativeDate } from "@/components/shared/RelativeDate";

export type AppItem = {
  id: string;
  jobId: string;
  title: string;
  company: string;
  location: string;
  status: string;
  createdAt: string;
};

const statuses = [
  { key: "all", fa: "همه", en: "All" },
  { key: "pending", fa: "در انتظار", en: "Pending" },
  { key: "reviewing", fa: "در حال بررسی", en: "Reviewing" },
  { key: "shortlisted", fa: "قبول شده", en: "Shortlisted" },
  { key: "rejected", fa: "رد شده", en: "Rejected" },
  { key: "hired", fa: "استخدام", en: "Hired" },
];

const tone: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  reviewing: "bg-primary/10 text-primary",
  shortlisted: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  hired: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  rejected: "bg-destructive/10 text-destructive",
};

export function ApplicationsList({
  items,
  isFa,
  locale,
}: {
  items: AppItem[];
  isFa: boolean;
  locale: string;
}) {
  const [filter, setFilter] = useState("all");
  const list = items.filter((i) => filter === "all" || i.status === filter);
  const label = (k: string) => {
    const s = statuses.find((x) => x.key === k);
    return s ? (isFa ? s.fa : s.en) : k;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setFilter(s.key)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              filter === s.key
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent"
            }`}
          >
            {isFa ? s.fa : s.en}
          </button>
        ))}
      </div>

      {list.map((a) => (
        <div
          key={a.id}
          className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm shadow-primary/5"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
            {(a.company || a.title).charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <Link
              href={`/${locale}/jobs/${a.jobId}`}
              className="block truncate font-semibold hover:text-primary"
            >
              {a.title}
            </Link>
            <p className="text-sm text-muted-foreground">{a.company}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              {a.location && (
                <>
                  <MapPin className="size-3.5" />
                  {a.location} ·{" "}
                </>
              )}
              <RelativeDate
                value={a.createdAt}
                locale={locale}
                exactDate={new Date(a.createdAt).toLocaleDateString(
                  isFa ? "fa-IR" : "en-US",
                )}
              />
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${tone[a.status] ?? "bg-muted"}`}
          >
            {label(a.status)}
          </span>
        </div>
      ))}
    </div>
  );
}
