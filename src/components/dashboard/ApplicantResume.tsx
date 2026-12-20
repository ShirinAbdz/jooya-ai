"use client";

import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";

import type { ParsedResume } from "@/lib/ai/schemas";

type Props = {
  applicationId: string;
  fileName: string | null;
  parsed: ParsedResume | null;
  locale: string;
};

// What the employer sees for one application: the resume the applicant sent
// (parsed summary, skills, latest roles) and a short-lived download link for the PDF.
export function ApplicantResume({ applicationId, fileName, parsed, locale }: Props) {
  const isFa = locale === "fa";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDownload() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/application/${applicationId}/resume`);
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.data?.url) {
        setError(
          isFa ? "دریافت فایل رزومه انجام نشد." : "Could not get the resume file.",
        );
        return;
      }

      window.open(result.data.url, "_blank", "noopener,noreferrer");
    } catch {
      setError(isFa ? "دریافت فایل رزومه انجام نشد." : "Could not get the resume file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <FileText className="size-4 shrink-0 text-primary" />
          <span className="truncate" dir="ltr">
            {fileName ?? "resume.pdf"}
          </span>
        </p>

        <button
          type="button"
          onClick={handleDownload}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:bg-muted disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          {isFa ? "دانلود پی‌دی‌اف" : "Download PDF"}
        </button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {parsed && (
        <div className="space-y-3 text-sm" dir="ltr">
          {parsed.summary && (
            <p className="line-clamp-4 leading-7 text-muted-foreground">
              {parsed.summary}
            </p>
          )}

          {parsed.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {parsed.skills.slice(0, 15).map((skill) => (
                <span key={skill} className="rounded-full bg-muted px-3 py-1 text-xs">
                  {skill}
                </span>
              ))}
              {parsed.skills.length > 15 && (
                <span className="rounded-full bg-muted px-3 py-1 text-xs">
                  +{parsed.skills.length - 15}
                </span>
              )}
            </div>
          )}

          {parsed.experience.length > 0 && (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {parsed.experience.slice(0, 3).map((item, index) => (
                <li key={`${item.company}-${index}`}>
                  {item.title} — {item.company}
                  {item.period ? ` (${item.period})` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
