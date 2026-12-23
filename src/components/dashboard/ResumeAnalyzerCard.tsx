"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FileSearch, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type ResumeOption = { id: string; file_name: string };

type Analysis = {
  summary: string;
  strengths: { point: string; evidence: string }[];
  improvements: {
    area: "summary" | "skills" | "experience" | "education" | "format";
    issue: string;
    suggestion: string;
    evidence: string;
  }[];
  stats: {
    skills: number;
    jobs: number;
    bullets: number;
    bulletsWithNumbers: number;
    hasSummary: boolean;
  };
};

// Error codes the API can return. Anything else shows the generic message.
const KNOWN_ERRORS = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "RATE_LIMIT_EXCEEDED",
  "RESUME_NOT_FOUND",
  "RESUME_INVALID",
  "INVALID_REQUEST",
] as const;

const AREAS = ["summary", "skills", "experience", "education", "format"] as const;

export function ResumeAnalyzerCard({ resumes }: { resumes: ResumeOption[] }) {
  const t = useTranslations("AgentsPage");
  const locale = useLocale();

  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const requestLock = useRequestLock();

  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : "en-US",
  );

  async function handleRun() {
    if (!resumeId) return;
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    setLoading(true);
    setAnalysis(null);

    try {
      const response = await fetch("/api/ai/resume-analyzer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId,
          locale: locale === "fa" ? "fa" : "en",
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const code = KNOWN_ERRORS.includes(result.error) ? result.error : "generic";
        toast.error(t(`errors.${code}`));
        return;
      }

      setAnalysis(result.data as Analysis);
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setLoading(false);
      requestLock.release();
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <FileSearch className="size-5 text-primary" />
          </div>

          <div>
            <h2 className="font-semibold">{t("analyzer.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("analyzer.description")}
            </p>
          </div>
        </div>

        {resumes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("matcher.noResumesHint")}{" "}
            <Link
              href="/dashboard/seeker/resumes"
              className="text-primary hover:underline"
            >
              {t("matcher.uploadLink")}
            </Link>
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="analyzer-resume">{t("analyzer.resumeLabel")}</Label>
              <select
                id="analyzer-resume"
                value={resumeId}
                onChange={(event) => setResumeId(event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.file_name}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              disabled={loading || !resumeId}
              onClick={handleRun}
            >
              {loading ? (
                <Loader2 className="me-2 size-4 animate-spin" />
              ) : (
                <Sparkles className="me-2 size-4" />
              )}
              {loading ? t("analyzer.running") : t("analyzer.run")}
            </Button>
          </>
        )}
      </section>

      {analysis && (
        <section className="space-y-6 rounded-xl border bg-card p-6">
          {analysis.summary && (
            <div>
              <h3 className="mb-2 font-semibold">{t("analysis.summary")}</h3>
              <p className="text-sm leading-7 text-muted-foreground">
                {analysis.summary}
              </p>
            </div>
          )}

          {/* Facts counted by our code, not by the AI */}
          <div>
            <h3 className="mb-2 font-semibold">{t("analysis.facts")}</h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-muted px-3 py-1">
                {t("analysis.skillsCount", {
                  count: numberFormatter.format(analysis.stats.skills),
                })}
              </span>
              <span className="rounded-full bg-muted px-3 py-1">
                {t("analysis.jobsCount", {
                  count: numberFormatter.format(analysis.stats.jobs),
                })}
              </span>
              <span className="rounded-full bg-muted px-3 py-1">
                {t("analysis.numbersInBullets", {
                  with: numberFormatter.format(analysis.stats.bulletsWithNumbers),
                  total: numberFormatter.format(analysis.stats.bullets),
                })}
              </span>
            </div>
          </div>

          {analysis.strengths.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">{t("analysis.strengths")}</h3>

              {analysis.strengths.map((item, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-green-500/20 bg-green-500/5 p-4"
                >
                  <p className="text-sm font-medium">{item.point}</p>
                  <blockquote
                    dir="ltr"
                    className="mt-2 line-clamp-3 border-s-2 ps-3 text-xs text-muted-foreground"
                  >
                    {item.evidence}
                  </blockquote>
                </div>
              ))}
            </div>
          )}

          {analysis.improvements.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">{t("analysis.improvements")}</h3>

              {analysis.improvements.map((item, index) => (
                <div key={index} className="rounded-lg border p-4">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
                    {AREAS.includes(item.area)
                      ? t(`analysis.areas.${item.area}`)
                      : item.area}
                  </span>

                  <p className="mt-2 text-sm font-medium">{item.issue}</p>
                  <p className="mt-1 text-sm leading-7 text-muted-foreground">
                    {item.suggestion}
                  </p>

                  {item.evidence && (
                    <blockquote
                      dir="ltr"
                      className="mt-2 line-clamp-3 border-s-2 ps-3 text-xs text-muted-foreground"
                    >
                      {item.evidence}
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground">{t("analysis.note")}</p>
        </section>
      )}
    </div>
  );
}
