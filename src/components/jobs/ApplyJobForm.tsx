"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type Props = {
  jobId: string;
  locale: string;
};

type FormStatus = "idle" | "submitting" | "success" | "error";
type ResumeOption = { id: string; file_name: string; status: string };

export default function ApplyJobForm({ jobId, locale }: Props) {
  const router = useRouter();
  const isFa = locale === "fa";

  const [coverLetter, setCoverLetter] = useState("");
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const [resumeLoading, setResumeLoading] = useState(true);
  const [resumeLoadError, setResumeLoadError] = useState(false);
  const requestLock = useRequestLock();

  // Load the seeker's own analyzed resumes (the API only returns the caller's).
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/api/resumes");
        if (!response.ok) throw new Error("Resume list request failed");

        const result = await response.json();
        const list = (result.data ?? []) as ResumeOption[];

        if (!cancelled) setResumes(list.filter((item) => item.status === "parsed"));
      } catch {
        if (!cancelled) setResumeLoadError(true);
      } finally {
        if (!cancelled) setResumeLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const errorTexts: Record<string, string> = {
    ALREADY_APPLIED: isFa
      ? "قبلاً برای این موقعیت درخواست فرستاده‌ای."
      : "You have already applied for this job.",
    FORBIDDEN: isFa
      ? "فقط کارجویان می‌توانند برای این موقعیت درخواست ارسال کنند."
      : "Only job seekers can apply for this position.",
    NOT_ALLOWED: isFa
      ? "اجازه ارسال درخواست برای این آگهی را نداری."
      : "You are not allowed to apply for this job.",
    JOB_NOT_FOUND: isFa ? "این آگهی پیدا نشد." : "This job was not found.",
    EXTERNAL_JOB: isFa
      ? "برای این آگهی باید در سایت اصلی درخواست بدهی."
      : "For this job you must apply on the original website.",
    RESUME_NOT_FOUND: isFa
      ? "این رزومه پیدا نشد یا هنوز تحلیل نشده."
      : "This resume was not found or is not analyzed yet.",
    RESUME_INVALID: isFa
      ? "اطلاعات این رزومه معتبر نیست. دوباره آپلودش کن."
      : "This resume's data is not valid. Upload it again.",
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !requestLock.acquire(() =>
        toast.info(
          isFa
            ? "لطفاً صبر کن تا درخواست فعلی تمام شود."
            : "Please wait for the current request to finish.",
        ),
      )
    ) {
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          ...(coverLetter.trim() && { coverLetter: coverLetter.trim() }),
          ...(resumeId && { resumeId }),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push(`/${locale}/login`);
        return;
      }

      if (!response.ok) {
        setStatus("error");
        setMessage(
          errorTexts[result.error] ??
            (isFa
              ? "هنگام ثبت درخواست مشکلی پیش آمد. دوباره تلاش کن."
              : "Something went wrong. Please try again."),
        );
        return;
      }

      setStatus("success");
      setMessage(
        isFa
          ? "درخواستت با موفقیت ثبت شد."
          : "Your application has been submitted successfully.",
      );

      setCoverLetter("");
      router.refresh();
    } catch (error) {
      console.error("Apply job error:", error);
      setStatus("error");
      setMessage(
        isFa
          ? "هنگام ثبت درخواست مشکلی پیش آمد. دوباره تلاش کن."
          : "Something went wrong. Please try again.",
      );
    } finally {
      requestLock.release();
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-6 sm:p-8">
      <h2 className="text-xl font-bold">
        {isFa ? "درخواست همکاری" : "Apply for this job"}
      </h2>

      {status === "success" ? (
        <p
          role="status"
          className="mt-5 rounded-xl bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400"
        >
          {message}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="resume" className="mb-2 block text-sm font-medium">
              {isFa ? "رزومه (اختیاری)" : "Resume (optional)"}
            </label>

            <select
              id="resume"
              value={resumeId}
              onChange={(event) => setResumeId(event.target.value)}
              disabled={status === "submitting" || resumeLoading}
              className="h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">
                {isFa ? "بدون رزومه" : "No resume"}
              </option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.file_name}
                </option>
              ))}
            </select>

            {resumeLoading && (
              <p role="status" className="mt-1 text-xs text-muted-foreground">
                {isFa ? "در حال دریافت رزومه‌ها..." : "Loading resumes..."}
              </p>
            )}
            {resumeLoadError && (
              <p role="alert" className="mt-1 text-xs text-destructive">
                {isFa
                  ? "دریافت فهرست رزومه‌ها انجام نشد؛ می‌توانی بدون رزومه ادامه بدهی."
                  : "Could not load resumes. You can continue without one."}
              </p>
            )}

            <p className="mt-1 text-xs text-muted-foreground">
              {resumes.length === 0
                ? isFa
                  ? "رزومهٔ تحلیل‌شده‌ای نداری. از پنل کارجو می‌توانی آپلودش کنی."
                  : "You have no analyzed resume. You can upload one from your dashboard."
                : isFa
                  ? "یک کپی از این رزومه برای کارفرما فرستاده می‌شود و تغییر بعدی‌ات روی آن اثر نمی‌گذارد."
                  : "A copy of this resume is sent to the employer; later changes will not affect it."}
            </p>
          </div>

          <div>
            <label
              htmlFor="coverLetter"
              className="mb-2 block text-sm font-medium"
            >
              {isFa ? "نامه معرفی (اختیاری)" : "Cover letter (optional)"}
            </label>

            <textarea
              id="coverLetter"
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
              rows={6}
              maxLength={5000}
              placeholder={
                isFa
                  ? "کمی درباره خودت و دلیل علاقه‌ات به این موقعیت بنویس..."
                  : "Tell the employer about yourself and why you're interested..."
              }
              className="w-full resize-y rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              disabled={status === "submitting"}
            />

            <p className="mt-1 text-xs text-muted-foreground">
              {coverLetter.length}/5000
            </p>
          </div>

          {message && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={status === "submitting"}
            aria-busy={status === "submitting"}
            className="w-full rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {status === "submitting" && (
              <LoaderCircle
                aria-hidden="true"
                className="me-2 inline size-4 animate-spin"
              />
            )}
            {status === "submitting"
              ? isFa
                ? "در حال ارسال..."
                : "Submitting..."
              : isFa
                ? "ارسال درخواست"
                : "Submit application"}
          </button>
        </form>
      )}
    </section>
  );
}
