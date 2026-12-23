"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardCheck, FileText, Search, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AgentSectionNavigation,
  getAgentSectionClass,
  useActiveAgentSection,
  type AgentSectionItem,
} from "@/components/dashboard/AgentSectionNavigation";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type JobOption = { id: string; title: string };
type ApplicationOption = { id: string; label: string };
type JobDraft = {
  title: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  skills: string[];
};
type CandidateMatch = {
  reasons: string[];
  profile: {
    headline: string | null;
    skills: string[];
    experienceYears: number;
  };
};
type ScreenerResult = {
  applicantCount: number;
  note: string;
  ranked: {
    applicantNumber: number;
    total: number;
    summary: string;
    concerns: string[];
    criteria: {
      id: string;
      name: string;
      weight: number;
      score: number;
      evidence: string;
      evidenceFound: boolean;
    }[];
  }[];
};
type Evaluation = {
  summary: string;
  strengths: { point: string; evidence: string }[];
  gaps: { point: string; evidence: string }[];
  interviewQuestions: string[];
};

export function EmployerAgentsWorkspace({
  jobs,
  applications,
  dataLoadError,
}: {
  jobs: JobOption[];
  applications: ApplicationOption[];
  dataLoadError: boolean;
}) {
  const t = useTranslations("EmployerAgents");
  const locale = useLocale();
  const [writerPrompt, setWriterPrompt] = useState("");
  const [jobDraft, setJobDraft] = useState<JobDraft | null>(null);
  const [finderPrompt, setFinderPrompt] = useState("");
  const [matches, setMatches] = useState<CandidateMatch[] | null>(null);
  const [jobId, setJobId] = useState(jobs[0]?.id ?? "");
  const [screen, setScreen] = useState<ScreenerResult | null>(null);
  const [applicationId, setApplicationId] = useState(applications[0]?.id ?? "");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loadingAgent, setLoadingAgent] = useState<string | null>(null);
  const requestLock = useRequestLock();
  const agentItems: AgentSectionItem[] = [
    {
      id: "job-writer",
      title: t("writer.title"),
      icon: "file",
      tone: "indigo",
    },
    {
      id: "candidate-finder",
      title: t("finder.title"),
      icon: "search",
      tone: "cyan",
    },
    {
      id: "resume-screener",
      title: t("screener.title"),
      icon: "clipboard",
      tone: "emerald",
    },
    {
      id: "candidate-evaluator",
      title: t("evaluator.title"),
      icon: "evaluator",
      tone: "orange",
    },
  ];
  const activeAgentId = useActiveAgentSection(agentItems);

  async function requestAgent<T>(
    key: string,
    endpoint: string,
    payload: Record<string, string>,
    onSuccess: (data: T) => void,
  ) {
    if (
      !requestLock.acquire(() =>
        toast.info(t("errors.REQUEST_IN_PROGRESS")),
      )
    ) {
      return;
    }

    setLoadingAgent(key);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          locale: locale === "fa" ? "fa" : "en",
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const code = typeof body.error === "string" ? body.error : "generic";
        toast.error(t(`errors.${code}`));
        return;
      }
      onSuccess(body.data as T);
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setLoadingAgent(null);
      requestLock.release();
    }
  }

  async function copyDraft() {
    if (!jobDraft) return;
    const text = [
      jobDraft.title,
      jobDraft.description,
      t("writer.requirements"),
      ...jobDraft.requirements.map((item) => `- ${item}`),
      t("writer.responsibilities"),
      ...jobDraft.responsibilities.map((item) => `- ${item}`),
      t("writer.skills"),
      ...jobDraft.skills.map((item) => `- ${item}`),
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("copied"));
    } catch {
      toast.error(t("errors.generic"));
    }
  }

  const evaluationSections = [
    { title: t("evaluator.strengths"), items: evaluation?.strengths ?? [] },
    { title: t("evaluator.gaps"), items: evaluation?.gaps ?? [] },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("subtitle")}</p>
      </header>

      {dataLoadError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {t("dataLoadError")}
        </p>
      )}

      <AgentSectionNavigation
        items={agentItems}
        activeId={activeAgentId}
        title={t("selectorTitle")}
        description={t("selectorDescription")}
      />

      <section
        id="job-writer"
        className={`${getAgentSectionClass(agentItems[0], activeAgentId)} space-y-5 rounded-xl border bg-card p-6`}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-muted p-2.5">
            <FileText className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold">{t("writer.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("writer.description")}
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-writer-prompt">{t("writer.promptLabel")}</Label>
          <Textarea
            id="job-writer-prompt"
            rows={5}
            maxLength={8000}
            dir="auto"
            value={writerPrompt}
            onChange={(event) => setWriterPrompt(event.target.value)}
            placeholder={t("writer.promptPlaceholder")}
          />
        </div>
        <Button
          type="button"
          isLoading={loadingAgent === "writer"}
          disabled={writerPrompt.trim().length < 30 || Boolean(loadingAgent)}
          onClick={() =>
            requestAgent<JobDraft>(
              "writer",
              "/api/ai/job-writer",
              { prompt: writerPrompt.trim() },
              setJobDraft,
            )
          }
        >
          {loadingAgent === "writer" ? t("writer.running") : t("writer.run")}
        </Button>
        {jobDraft && (
          <div className="space-y-4 border-t pt-5">
            <h3 className="text-lg font-semibold">{jobDraft.title}</h3>
            <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {jobDraft.description}
            </p>
            {[
              [t("writer.requirements"), jobDraft.requirements],
              [t("writer.responsibilities"), jobDraft.responsibilities],
              [t("writer.skills"), jobDraft.skills],
            ].map(([title, items]) => (
              <div key={title as string}>
                <h4 className="font-medium">{title}</h4>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  {(items as string[]).map((item, index) => (
                    <li key={`${title}-${index}`}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            <Button type="button" variant="outline" onClick={copyDraft}>
              {t("writer.copy")}
            </Button>
          </div>
        )}
      </section>

      <section
        id="candidate-finder"
        className={`${getAgentSectionClass(agentItems[1], activeAgentId)} space-y-5 rounded-xl border bg-card p-6`}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-muted p-2.5">
            <Search className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold">{t("finder.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("finder.description")}
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="candidate-finder-job">{t("finder.jobLabel")}</Label>
          <Textarea
            id="candidate-finder-job"
            rows={6}
            maxLength={15000}
            dir="auto"
            value={finderPrompt}
            onChange={(event) => setFinderPrompt(event.target.value)}
            placeholder={t("finder.jobPlaceholder")}
          />
        </div>
        <Button
          type="button"
          isLoading={loadingAgent === "finder"}
          disabled={finderPrompt.trim().length < 50 || Boolean(loadingAgent)}
          onClick={() =>
            requestAgent<{ matches: CandidateMatch[] }>(
              "finder",
              "/api/ai/candidate-finder",
              { jobText: finderPrompt.trim() },
              (data) => setMatches(data.matches),
            )
          }
        >
          {loadingAgent === "finder" ? t("finder.running") : t("finder.run")}
        </Button>
        {matches && (
          <div className="space-y-3 border-t pt-5">
            {matches.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("finder.empty")}
              </p>
            ) : (
              matches.map((match, index) => (
                <article key={index} className="rounded-lg border p-4">
                  <p className="font-medium">
                    {t("finder.candidateNumber", { number: index + 1 })}
                  </p>
                  {match.profile.headline && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {match.profile.headline}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t("finder.experience", {
                      years: new Intl.NumberFormat(
                        locale === "fa" ? "fa-IR" : "en-US",
                      ).format(match.profile.experienceYears),
                    })}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {match.profile.skills.map((skill, skillIndex) => (
                      <span
                        key={`${skill}-${skillIndex}`}
                        className="rounded-full bg-muted px-2.5 py-1 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                    {match.reasons.map((reason, reasonIndex) => (
                      <li key={reasonIndex}>{reason}</li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}
      </section>

      <section
        id="resume-screener"
        className={`${getAgentSectionClass(agentItems[2], activeAgentId)} space-y-5 rounded-xl border bg-card p-6`}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-muted p-2.5">
            <ClipboardCheck className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold">{t("screener.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("screener.description")}
            </p>
          </div>
        </div>
        {jobs.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("noJobs")}</p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="screener-job">{t("screener.jobLabel")}</Label>
              <select
                id="screener-job"
                value={jobId}
                onChange={(event) => setJobId(event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              isLoading={loadingAgent === "screener"}
              disabled={!jobId || Boolean(loadingAgent)}
              onClick={() =>
                requestAgent<ScreenerResult>(
                  "screener",
                  "/api/ai/resume-screener",
                  { jobId },
                  setScreen,
                )
              }
            >
              {loadingAgent === "screener"
                ? t("screener.running")
                : t("screener.run")}
            </Button>
          </>
        )}
        {screen && (
          <div className="space-y-4 border-t pt-5">
            <p className="text-sm text-muted-foreground">
              {t("screener.count", { count: screen.applicantCount })}
            </p>
            {screen.ranked.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("screener.empty")}
              </p>
            ) : (
              screen.ranked.map((candidate) => (
                <article
                  key={candidate.applicantNumber}
                  className="space-y-3 rounded-lg border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-medium">
                      {t("finder.candidateNumber", {
                        number: candidate.applicantNumber,
                      })}
                    </h3>
                    <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">
                      {candidate.total}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {candidate.summary}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {candidate.criteria.map((criterion) => (
                      <span
                        key={criterion.id}
                        className="rounded-full bg-muted px-2.5 py-1 text-xs"
                      >
                        {criterion.name}: {criterion.score}/10
                      </span>
                    ))}
                  </div>
                  {candidate.criteria.some(
                    (criterion) =>
                      criterion.evidence && !criterion.evidenceFound,
                  ) && (
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      {t("screener.unverifiedEvidence")}
                    </p>
                  )}
                </article>
              ))
            )}
            <p className="text-xs text-muted-foreground">{screen.note}</p>
          </div>
        )}
      </section>

      <section
        id="candidate-evaluator"
        className={`${getAgentSectionClass(agentItems[3], activeAgentId)} space-y-5 rounded-xl border bg-card p-6`}
      >
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-muted p-2.5">
            <UserRoundCheck className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold">{t("evaluator.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("evaluator.description")}
            </p>
          </div>
        </div>
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("evaluator.noApplications")}
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="evaluator-application">
                {t("evaluator.applicationLabel")}
              </Label>
              <select
                id="evaluator-application"
                value={applicationId}
                onChange={(event) => setApplicationId(event.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    {application.label}
                  </option>
                ))}
              </select>
            </div>
            <Button
              type="button"
              isLoading={loadingAgent === "evaluator"}
              disabled={!applicationId || Boolean(loadingAgent)}
              onClick={() =>
                requestAgent<Evaluation>(
                  "evaluator",
                  "/api/ai/candidate-evaluator",
                  { applicationId },
                  setEvaluation,
                )
              }
            >
              {loadingAgent === "evaluator"
                ? t("evaluator.running")
                : t("evaluator.run")}
            </Button>
          </>
        )}
        {evaluation && (
          <div className="space-y-4 border-t pt-5">
            <p className="text-sm leading-7">{evaluation.summary}</p>
            {evaluationSections.map(({ title, items }) => (
              <div key={title} className="space-y-2">
                <h3 className="font-medium">{title}</h3>
                {items.map((item, index) => (
                  <article key={index} className="rounded-lg border p-3">
                    <p className="text-sm">{item.point}</p>
                    {item.evidence && (
                      <blockquote
                        dir="auto"
                        className="mt-2 border-s-2 ps-3 text-xs text-muted-foreground"
                      >
                        {item.evidence}
                      </blockquote>
                    )}
                  </article>
                ))}
              </div>
            ))}
            <div>
              <h3 className="font-medium">{t("evaluator.questions")}</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
                {evaluation.interviewQuestions.map((question, index) => (
                  <li key={index}>{question}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("evaluator.note")}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
