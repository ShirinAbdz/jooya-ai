
"use client";

import { useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { createClient, getSessionUser } from "@/lib/supabase/client";

type Props = {
  jobId: string;
  locale: string;
  isAuthenticated: boolean;
  canSave: boolean;
  initialIsSaved: boolean;
  checkFailed: boolean;
};

export default function SaveJobButton({
  jobId,
  locale,
  isAuthenticated,
  canSave,
  initialIsSaved,
  checkFailed,
}: Props) {
  const isFa = locale === "fa";

  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const requestLock = useRequestLock();

  if (!isAuthenticated) {
    return (
      <Link
        href={`/${locale}/login`}
        className="inline-flex rounded-xl border px-4 py-2 text-sm font-medium hover:bg-accent"
      >
        {isFa ? "ورود برای ذخیره آگهی" : "Log in to save this job"}
      </Link>
    );
  }

  if (!canSave) return null;

  if (checkFailed) {
    return (
      <p className="text-sm text-destructive">
        {isFa
          ? "بررسی وضعیت ذخیره آگهی ممکن نشد."
          : "Could not check saved job status."}
      </p>
    );
  }

  async function handleToggleSave() {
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

    setIsLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await getSessionUser(supabase);

      if (authError || !user) {
        throw new Error("AUTH_REQUIRED");
      }

      if (isSaved) {
        const { error: deleteError } = await supabase
          .from("saved_jobs")
          .delete()
          .eq("job_id", jobId)
          .eq("seeker_id", user.id);

        if (deleteError) {
          throw deleteError;
        }

        setIsSaved(false);
        toast.success(
          isFa ? "آگهی از ذخیره‌شده‌ها حذف شد." : "Job removed from saved jobs.",
        );
      } else {
        const { error: insertError } = await supabase
          .from("saved_jobs")
          .insert({
            job_id: jobId,
            seeker_id: user.id,
          });

        if (insertError) {
          throw insertError;
        }

        setIsSaved(true);
        toast.success(isFa ? "آگهی ذخیره شد." : "Job saved.");
      }
    } catch (err) {
      const dbError = err as {
        message?: string;
        code?: string;
        details?: string;
        hint?: string;
      };

      console.error(
        "Save job error:",
        JSON.stringify(
          {
            message: dbError.message,
            code: dbError.code,
            details: dbError.details,
            hint: dbError.hint,
          },
          null,
          2,
        ),
      );

      setError(
        isFa
          ? "ذخیره آگهی انجام نشد. دوباره تلاش کن."
          : "Could not update saved job. Please try again.",
      );
    } finally {
      setIsLoading(false);
      requestLock.release();
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleToggleSave}
        disabled={isLoading}
        aria-pressed={isSaved}
        aria-busy={isLoading}
        className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <span aria-hidden="true">{isSaved ? "★" : "☆"}</span>
        )}

        {isLoading
          ? isFa
            ? "لطفاً صبر کن..."
            : "Please wait..."
          : isSaved
            ? isFa
              ? "ذخیره‌شده"
              : "Saved"
            : isFa
              ? "ذخیره آگهی"
              : "Save job"}
      </button>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
