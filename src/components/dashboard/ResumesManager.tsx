"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import type { ParsedResume } from "@/lib/ai/schemas";

export type ResumeItem = {
  id: string;
  file_name: string;
  file_size: number;
  status: "uploaded" | "parsed" | "failed";
  created_at: string;
  parsed: ParsedResume | null;
};

const MAX_BYTES = 2 * 1024 * 1024; // same limit as the server

// Error codes the API can return. Anything else shows the generic message.
const KNOWN_ERRORS = [
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "INVALID_FILE",
  "FILE_TOO_LARGE",
  "RESUME_LIMIT",
  "RATE_LIMIT_EXCEEDED",
  "UNREADABLE_PDF",
  "UNSUPPORTED_LANGUAGE",
  "PARSE_FAILED",
] as const;

export function ResumesManager({ resumes }: { resumes: ResumeItem[] }) {
  const t = useTranslations("Resumes");
  const locale = useLocale();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const requestLock = useRequestLock();

  function errorText(code: unknown) {
    return KNOWN_ERRORS.includes(code as (typeof KNOWN_ERRORS)[number])
      ? t(`errors.${code as string}`)
      : t("errors.generic");
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow choosing the same file again

    if (!file) return;

    // Quick checks for a faster answer. The server checks everything again.
    if (file.type !== "application/pdf") {
      toast.error(t("errors.INVALID_FILE"));
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error(t("errors.FILE_TOO_LARGE"));
      return;
    }

    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/resumes", { method: "POST", body });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        toast.error(errorText(result.error));
      } else {
        toast.success(t("uploaded"));
      }

      // Refresh the list (a failed AI step still leaves a saved "failed" row).
      router.refresh();
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setUploading(false);
      requestLock.release();
    }
  }

  async function handleDelete(id: string) {
    if (
      !requestLock.acquire(() => toast.info(t("errors.REQUEST_IN_PROGRESS")))
    ) {
      return;
    }

    if (!window.confirm(t("confirmDelete"))) {
      requestLock.release();
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/resumes/${id}`, { method: "DELETE" });

      if (!response.ok) {
        toast.error(t("errors.generic"));
        return;
      }

      toast.success(t("deleted"));
      router.refresh();
    } catch {
      toast.error(t("errors.generic"));
    } finally {
      setDeletingId(null);
      requestLock.release();
    }
  }

  const dateFormatter = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-IR" : "en-US",
    { dateStyle: "medium" },
  );
  const numberFormatter = new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : "en-US",
  );

  return (
    <div className="space-y-6">
      {/* Upload box */}
      <div className="rounded-xl border border-dashed bg-card p-6 text-center">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={uploading || deletingId !== null}
          onChange={handleFile}
        />

        <Button
          type="button"
          disabled={uploading || deletingId !== null}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="me-2 size-4 animate-spin" />
          ) : (
            <Upload className="me-2 size-4" />
          )}
          {uploading ? t("uploading") : t("upload")}
        </Button>

        <p className="mt-3 text-xs text-muted-foreground">{t("uploadHint")}</p>
      </div>

      {/* List */}
      {resumes.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center">
          <FileText className="mx-auto mb-3 size-8 text-muted-foreground" />
          <p className="font-medium">{t("empty")}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("emptyHint")}</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {resumes.map((resume) => {
            const isOpen = openId === resume.id;

            return (
              <li key={resume.id} className="rounded-xl border bg-card p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium" dir="ltr">
                      {resume.file_name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {numberFormatter.format(Math.round(resume.file_size / 1024))}{" "}
                      {t("kb")} ·{" "}
                      {dateFormatter.format(new Date(resume.created_at))}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        resume.status === "parsed"
                          ? "bg-green-500/10 text-green-600"
                          : resume.status === "failed"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-yellow-500/10 text-yellow-600"
                      }`}
                    >
                      {t(`status.${resume.status}`)}
                    </span>

                    {resume.parsed && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setOpenId(isOpen ? null : resume.id)}
                        aria-expanded={isOpen}
                      >
                        {isOpen ? t("hide") : t("view")}
                        <ChevronDown
                          className={`ms-1 size-4 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deletingId !== null || uploading}
                      onClick={() => handleDelete(resume.id)}
                    >
                      <Trash2 className="me-1 size-4" />
                      {t("delete")}
                    </Button>
                  </div>
                </div>

                {isOpen && resume.parsed && (
                  <ParsedView parsed={resume.parsed} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Read-only view of what the AI extracted from the PDF.
function ParsedView({ parsed }: { parsed: ParsedResume }) {
  const t = useTranslations("Resumes");

  return (
    <div className="mt-5 space-y-5 border-t pt-5 text-sm" dir="ltr">
      {parsed.name && <p className="text-base font-semibold">{parsed.name}</p>}

      {parsed.summary && (
        <section>
          <h3 className="mb-1 font-medium">{t("sections.summary")}</h3>
          <p className="leading-7 text-muted-foreground">{parsed.summary}</p>
        </section>
      )}

      {parsed.skills.length > 0 && (
        <section>
          <h3 className="mb-2 font-medium">{t("sections.skills")}</h3>
          <div className="flex flex-wrap gap-2">
            {parsed.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-muted px-3 py-1 text-xs"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {parsed.experience.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-medium">{t("sections.experience")}</h3>
          {parsed.experience.map((item, index) => (
            <div key={`${item.company}-${index}`}>
              <p className="font-medium">
                {item.title} — {item.company}
              </p>
              {item.period && (
                <p className="text-xs text-muted-foreground">{item.period}</p>
              )}
              <ul className="mt-2 list-inside list-disc space-y-1 text-muted-foreground">
                {item.bullets.map((bullet, bulletIndex) => (
                  <li key={bulletIndex}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {parsed.education.length > 0 && (
        <section>
          <h3 className="mb-1 font-medium">{t("sections.education")}</h3>
          <ul className="space-y-1 text-muted-foreground">
            {parsed.education.map((item, index) => (
              <li key={`${item.school}-${index}`}>
                {item.degree ? `${item.degree} — ` : ""}
                {item.school}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
