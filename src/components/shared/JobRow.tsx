import { Bookmark, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { sampleJobs } from "@/lib/sample/data";

type Job = (typeof sampleJobs)[number];

export function JobRow({
  job,
  locale,
  trailing,
}: {
  job: Job;
  locale: string;
  trailing?: React.ReactNode;
}) {
  const k = locale === "fa" ? "fa" : "en";
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm shadow-primary/5 transition-shadow hover:shadow-md">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-bold text-primary">
        {job.letter}
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href="/jobs"
          className="block truncate font-semibold hover:text-primary"
        >
          {job.title[k]}
        </Link>
        <p className="text-sm text-muted-foreground">{job.company}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" />
          {job.city[k]}
          <span>•</span>
          {job.type[k]}
        </p>
      </div>
      {trailing ?? (
        <Bookmark className="size-5 shrink-0 text-muted-foreground" />
      )}
    </div>
  );
}
