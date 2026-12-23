"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MessageCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type ResumeOption = { id: string; file_name: string };
type CoachResult = {
  coverLetter: string;
  interviewQuestions: { question: string; preparation: string }[];
  talkingPoints: string[];
};

export function ApplicationCoachCard({
  resumes,
}: {
  resumes: ResumeOption[];
}) {
  const t = useTranslations("AgentsPage");
  const locale = useLocale();
  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? "");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState<CoachResult | null>(null);
  const [loading, setLoading] = useState(false);
  const requestLock = useRequestLock();

  async function handleRun() {
    if (!resumeId || jobText.trim().length < 50) return;
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/ai/application-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId,
          jobText: jobText.trim(),
          locale: locale === "fa" ? "fa" : "en",
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const code = typeof body.error === "string" ? body.error : "generic";
        toast.error(t(`errors.${code}`));
        return;
      }
      setResult(body.data as CoachResult);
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
            <MessageCircle className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{t("coach.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("coach.description")}
            </p>
          </div>
        </div>

        {resumes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("coach.noResumes")}
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="coach-resume">{t("coach.resumeLabel")}</Label>
              <select
                id="coach-resume"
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

            <div className="space-y-2">
              <Label htmlFor="coach-job">{t("coach.jobLabel")}</Label>
              <Textarea
                id="coach-job"
                rows={7}
                maxLength={15000}
                dir="auto"
                value={jobText}
                onChange={(event) => setJobText(event.target.value)}
                placeholder={t("coach.jobPlaceholder")}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              {t("coach.jobHint")}
            </p>
            <Button
              type="button"
              isLoading={loading}
              disabled={loading || jobText.trim().length < 50}
              onClick={handleRun}
            >
              {!loading && <Sparkles className="me-2 size-4" />}
              {loading ? t("coach.running") : t("coach.run")}
            </Button>
          </>
        )}
      </section>

      {result && (
        <section className="space-y-5 rounded-xl border bg-card p-6">
          <div>
            <h3 className="font-semibold">{t("coach.coverLetter")}</h3>
            <p className="mt-2 whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-sm leading-7">
              {result.coverLetter}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">{t("coach.talkingPoints")}</h3>
            <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-6 text-muted-foreground">
              {result.talkingPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold">{t("coach.interviewQuestions")}</h3>
            {result.interviewQuestions.map((item, index) => (
              <article key={index} className="rounded-lg border p-4">
                <p className="text-sm font-medium">{item.question}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.preparation}
                </p>
              </article>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t("coach.note")}</p>
        </section>
      )}
    </div>
  );
}
