"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Copy, Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import type { Change } from "@/lib/ai/schemas";
import { applyChanges } from "@/lib/ai/text";

type ResumeOption = { id: string; file_name: string };

type Question = { id: string; skill: string; text: string };
type AnswerValue = "yes" | "familiar" | "no";

type StartResult = {
  runId: string;
  questions: Question[];
  scoreBefore: number;
  resumeText: string;
};

type FinishResult = {
  changes: Change[];
  rejected: (Change & { reason: string })[];
  scoreBefore: number;
  scoreAfter: number;
  provenancePct: number;
};

// Error codes the API can return. Anything else shows the generic message.
const KNOWN_ERRORS = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "RATE_LIMIT_EXCEEDED",
  "RESUME_NOT_FOUND",
  "RESUME_INVALID",
  "INVALID_REQUEST",
  "RUN_NOT_FOUND",
  "RUN_ALREADY_FINISHED",
] as const;

const ANSWERS: AnswerValue[] = ["yes", "familiar", "no"];

export function ResumeTailorCard({ resumes }: { resumes: ResumeOption[] }) {
  const t = useTranslations("AgentsPage");
  const locale = useLocale();

  const [resumeId, setResumeId] = useState(resumes[0]?.id ?? "");
  const [jobText, setJobText] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 2 (questions)
  const [start, setStart] = useState<StartResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [details, setDetails] = useState<Record<string, string>>({});

  // Step 3 (result)
  const [result, setResult] = useState<FinishResult | null>(null);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const requestLock = useRequestLock();

  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : "en-US",
  );

  function showError(code: unknown) {
    const known = KNOWN_ERRORS.includes(code as (typeof KNOWN_ERRORS)[number]);
    toast.error(t(`errors.${known ? (code as string) : "generic"}`));
  }

  function reset() {
    setStart(null);
    setResult(null);
    setAnswers({});
    setDetails({});
    setAccepted({});
  }

  async function post(url: string, body: unknown) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json().catch(() => ({}));
    return { ok: response.ok, json };
  }

  async function handleStart() {
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    setLoading(true);

    try {
      const { ok, json } = await post("/api/ai/resume-tailor/start", {
        resumeId,
        jobText: jobText.trim(),
        locale: locale === "fa" ? "fa" : "en",
      });

      if (!ok) {
        showError(json.error);
        return;
      }

      setStart(json.data as StartResult);
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setLoading(false);
      requestLock.release();
    }
  }

  async function handleFinish() {
    if (!start) return;
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    setLoading(true);

    try {
      // Unanswered questions count as "no": the AI never assumes a skill.
      const body = {
        runId: start.runId,
        answers: start.questions.map((question) => ({
          questionId: question.id,
          answer: answers[question.id] ?? "no",
          ...((answers[question.id] === "yes" || answers[question.id] === "familiar") &&
          details[question.id]?.trim()
            ? { detail: details[question.id].trim().slice(0, 500) }
            : {}),
        })),
      };

      const { ok, json } = await post("/api/ai/resume-tailor/finish", body);

      if (!ok) {
        showError(json.error);
        return;
      }

      const data = json.data as FinishResult;
      setResult(data);
      setAccepted(Object.fromEntries(data.changes.map((change) => [change.id, true])));
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setLoading(false);
      requestLock.release();
    }
  }

  // The tailored text = original text + only the changes the user accepted.
  const tailoredText =
    start && result
      ? applyChanges(
          start.resumeText,
          result.changes.filter((change) => accepted[change.id]),
        )
      : "";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(tailoredText);
      toast.success(t("tailor.copied"));
    } catch {
      toast.error(t("errors.generic"));
    }
  }

  const canStart = Boolean(resumeId) && jobText.trim().length >= 50 && !loading;

  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Wand2 className="size-5 text-primary" />
          </div>

          <div>
            <h2 className="font-semibold">{t("tailor.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("tailor.description")}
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
        ) : !start ? (
          // ---------------- Step 1: resume + job text ----------------
          <>
            <div className="space-y-2">
              <Label htmlFor="tailor-resume">{t("tailor.resumeLabel")}</Label>
              <select
                id="tailor-resume"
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
              <Label htmlFor="tailor-job">{t("tailor.jobLabel")}</Label>
              <Textarea
                id="tailor-job"
                rows={8}
                maxLength={15000}
                dir="auto"
                value={jobText}
                onChange={(event) => setJobText(event.target.value)}
                placeholder={t("tailor.jobPlaceholder")}
              />
              <p className="text-xs text-muted-foreground">
                {t("tailor.jobHint")}
              </p>
            </div>

            <Button type="button" disabled={!canStart} onClick={handleStart}>
              {loading ? (
                <Loader2 className="me-2 size-4 animate-spin" />
              ) : (
                <Sparkles className="me-2 size-4" />
              )}
              {loading ? t("tailor.analyzing") : t("tailor.start")}
            </Button>
          </>
        ) : !result ? (
          // ---------------- Step 2: questions ----------------
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground">
              {t("tailor.scoreBefore", {
                score: numberFormatter.format(start.scoreBefore),
              })}
            </p>

            {start.questions.length === 0 ? (
              <p className="text-sm">{t("tailor.noQuestions")}</p>
            ) : (
              <>
                <p className="text-sm font-medium">{t("tailor.questionsIntro")}</p>

                {start.questions.map((question) => {
                  const value = answers[question.id] ?? "no";

                  return (
                    <div key={question.id} className="space-y-3 rounded-lg border p-4">
                      <p className="text-sm font-medium">
                        <span dir="ltr" className="me-2 rounded bg-muted px-2 py-0.5 text-xs">
                          {question.skill}
                        </span>
                        {question.text}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {ANSWERS.map((option) => (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={value === option}
                            onClick={() =>
                              setAnswers((current) => ({
                                ...current,
                                [question.id]: option,
                              }))
                            }
                            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                              value === option
                                ? "border-primary bg-primary text-primary-foreground"
                                : "hover:bg-muted"
                            }`}
                          >
                            {t(`tailor.answers.${option}`)}
                          </button>
                        ))}
                      </div>

                      {(value === "yes" || value === "familiar") && (
                        <Textarea
                          rows={2}
                          maxLength={500}
                          value={details[question.id] ?? ""}
                          onChange={(event) =>
                            setDetails((current) => ({
                              ...current,
                              [question.id]: event.target.value,
                            }))
                          }
                          placeholder={t("tailor.detailPlaceholder")}
                        />
                      )}
                    </div>
                  );
                })}
              </>
            )}

            <div className="flex flex-wrap gap-3">
              <Button type="button" disabled={loading} onClick={handleFinish}>
                {loading ? (
                  <Loader2 className="me-2 size-4 animate-spin" />
                ) : (
                  <Sparkles className="me-2 size-4" />
                )}
                {loading ? t("tailor.rewriting") : t("tailor.finish")}
              </Button>

              <Button type="button" variant="outline" disabled={loading} onClick={reset}>
                {t("tailor.startOver")}
              </Button>
            </div>
          </div>
        ) : (
          // ---------------- Step 3: result ----------------
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-muted px-3 py-1">
                {t("tailor.scoreBefore", {
                  score: numberFormatter.format(result.scoreBefore),
                })}
              </span>
              <span className="rounded-full bg-muted px-3 py-1">
                {t("tailor.scoreAfter", {
                  score: numberFormatter.format(result.scoreAfter),
                })}
              </span>
            </div>

            {result.changes.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("tailor.noChanges")}</p>
            ) : (
              <div className="space-y-3">
                <h3 className="font-semibold">{t("tailor.changesTitle")}</h3>

                {result.changes.map((change) => (
                  <label
                    key={change.id}
                    className="block cursor-pointer space-y-2 rounded-lg border p-4"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={Boolean(accepted[change.id])}
                        onChange={(event) =>
                          setAccepted((current) => ({
                            ...current,
                            [change.id]: event.target.checked,
                          }))
                        }
                      />
                      {t(`tailor.sections.${change.section}`)}
                    </span>

                    {change.before && (
                      <p dir="ltr" className="line-clamp-3 border-s-2 ps-3 text-xs text-muted-foreground line-through">
                        {change.before}
                      </p>
                    )}
                    <p dir="ltr" className="border-s-2 border-green-500 ps-3 text-xs">
                      {change.after}
                    </p>
                  </label>
                ))}
              </div>
            )}

            {result.rejected.length > 0 && (
              <details className="rounded-lg border p-4 text-sm">
                <summary className="cursor-pointer font-medium">
                  {t("tailor.rejectedTitle", {
                    count: numberFormatter.format(result.rejected.length),
                  })}
                </summary>
                <p className="mt-2 text-xs text-muted-foreground">
                  {t("tailor.rejectedHint")}
                </p>
                <ul dir="ltr" className="mt-3 list-inside list-disc space-y-2 text-xs text-muted-foreground">
                  {result.rejected.map((change) => (
                    <li key={change.id}>{change.reason}</li>
                  ))}
                </ul>
              </details>
            )}

            <div className="space-y-2">
              <h3 className="font-semibold">{t("tailor.finalTitle")}</h3>
              <pre
                dir="ltr"
                className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-4 text-xs leading-6"
              >
                {tailoredText}
              </pre>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={handleCopy}>
                <Copy className="me-2 size-4" />
                {t("tailor.copy")}
              </Button>

              <Button type="button" variant="outline" onClick={reset}>
                {t("tailor.startOver")}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">{t("tailor.note")}</p>
          </div>
        )}
      </section>
    </div>
  );
}
