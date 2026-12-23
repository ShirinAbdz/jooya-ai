"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bot, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type ResumeOption = { id: string; file_name: string };

type Match = {
  jobId: string;
  title: string;
  company: string;
  score: number;
  missingSkills: string[];
  reasons: string[];
};

// Error codes the API can return. Anything else shows the generic message.
const KNOWN_ERRORS = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "SEEKER_PROFILE_NOT_FOUND",
  "RATE_LIMIT_EXCEEDED",
  "RESUME_NOT_FOUND",
  "RESUME_INVALID",
  "INVALID_REQUEST",
] as const;

export function JobMatcherCard({ resumes }: { resumes: ResumeOption[] }) {
  const t = useTranslations("AgentsPage");
  const locale = useLocale();

  const [resumeId, setResumeId] = useState("");
  const [preferences, setPreferences] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const requestLock = useRequestLock();

  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : "en-US",
  );

  async function handleRun() {
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    setLoading(true);
    setErrorCode(null);
    setMatches(null);

    try {
      const response = await fetch("/api/ai/job-matcher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: locale === "fa" ? "fa" : "en",
          ...(resumeId && { resumeId }),
          ...(preferences.trim() && { preferences: preferences.trim() }),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const code = KNOWN_ERRORS.includes(result.error) ? result.error : "generic";
        setErrorCode(code);
        toast.error(t(`errors.${code}`));
        return;
      }

      setMatches(result.data?.matches ?? []);
    } catch {
      setErrorCode("generic");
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
            <Bot className="size-5 text-primary" />
          </div>

          <div>
            <h2 className="font-semibold">{t("matcher.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("matcher.description")}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="resume">{t("matcher.resumeLabel")}</Label>
          <select
            id="resume"
            value={resumeId}
            onChange={(event) => setResumeId(event.target.value)}
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">{t("matcher.noResume")}</option>
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>
                {resume.file_name}
              </option>
            ))}
          </select>
          {resumes.length === 0 && (
            <p className="text-xs text-muted-foreground">
              {t("matcher.noResumesHint")}{" "}
              <Link
                href="/dashboard/seeker/resumes"
                className="text-primary hover:underline"
              >
                {t("matcher.uploadLink")}
              </Link>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="preferences">{t("matcher.preferencesLabel")}</Label>
          <Textarea
            id="preferences"
            rows={3}
            maxLength={500}
            value={preferences}
            onChange={(event) => setPreferences(event.target.value)}
            placeholder={t("matcher.preferencesPlaceholder")}
          />
        </div>

        <Button type="button" disabled={loading} onClick={handleRun}>
          {loading ? (
            <Loader2 className="me-2 size-4 animate-spin" />
          ) : (
            <Sparkles className="me-2 size-4" />
          )}
          {loading ? t("matcher.running") : t("matcher.run")}
        </Button>
      </section>

      {errorCode === "SEEKER_PROFILE_NOT_FOUND" && (
        <p className="text-sm">
          <Link
            href="/dashboard/seeker/profile"
            className="text-primary hover:underline"
          >
            {t("matcher.completeProfile")}
          </Link>
        </p>
      )}

      {matches && matches.length === 0 && (
        <div className="rounded-xl border bg-card p-8 text-center">
          <p className="font-medium">{t("results.emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("results.emptyHint")}
          </p>
        </div>
      )}

      {matches && matches.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-semibold">{t("results.title")}</h2>

          {matches.map((match) => (
            <article key={match.jobId} className="rounded-xl border bg-card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-semibold">{match.title}</h3>
                  {match.company && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {match.company}
                    </p>
                  )}
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
                    match.score >= 70
                      ? "bg-green-500/10 text-green-600"
                      : match.score >= 40
                        ? "bg-yellow-500/10 text-yellow-600"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {t("results.score")}: {numberFormatter.format(match.score)}%
                </span>
              </div>

              {match.reasons.length > 0 && (
                <ul className="mt-4 list-inside list-disc space-y-1 text-sm leading-7 text-muted-foreground">
                  {match.reasons.map((reason, index) => (
                    <li key={index}>{reason}</li>
                  ))}
                </ul>
              )}

              {match.missingSkills.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-muted-foreground">
                    {t("results.missingSkills")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {match.missingSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-muted px-3 py-1 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 border-t pt-4">
                <Link
                  href={`/jobs/${match.jobId}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  {t("results.viewJob")}
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
