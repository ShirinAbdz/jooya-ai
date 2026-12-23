
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type ApplicationStatus =
  | "pending"
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "hired";

type Props = {
  applicationId: string;
  initialStatus: ApplicationStatus;
  locale: string;
};

export default function ApplicationStatusSelect({
  applicationId,
  initialStatus,
  locale,
}: Props) {
  const isFa = locale === "fa";
  const router = useRouter();

  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestLock = useRequestLock();

  const options: { value: ApplicationStatus; fa: string; en: string }[] = [
    { value: "pending", fa: "در انتظار بررسی", en: "Pending" },
    { value: "reviewing", fa: "در حال بررسی", en: "Reviewing" },
    { value: "shortlisted", fa: "منتخب اولیه", en: "Shortlisted" },
    { value: "rejected", fa: "رد شده", en: "Rejected" },
    { value: "hired", fa: "استخدام شده", en: "Hired" },
  ];

  async function handleStatusChange(nextStatus: ApplicationStatus) {
    if (nextStatus === status) return;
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

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const { data, error: updateError } = await supabase
        .from("applications")
        .update({ status: nextStatus })
        .eq("id", applicationId)
        .select("id")
        .maybeSingle();

      if (updateError || !data) {
        setError(
          isFa
            ? "تغییر وضعیت انجام نشد. دوباره تلاش کنید."
            : "Could not update application status.",
        );
        return;
      }

      setStatus(nextStatus);
      toast.success(
        isFa ? "وضعیت درخواست به‌روز شد." : "Application status updated.",
      );
      router.refresh();
    } catch {
      setError(
        isFa
          ? "تغییر وضعیت انجام نشد. دوباره تلاش کنید."
          : "Could not update application status.",
      );
    } finally {
      setLoading(false);
      requestLock.release();
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {isFa ? "وضعیت درخواست" : "Application status"}
      </label>

      <select
        value={status}
        disabled={loading}
        onChange={(event) =>
          handleStatusChange(event.target.value as ApplicationStatus)
        }
        className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors focus:border-primary disabled:cursor-not-allowed disabled:opacity-60 sm:w-56"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {isFa ? option.fa : option.en}
          </option>
        ))}
      </select>

      {loading && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
          <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
          {isFa ? "در حال ذخیره..." : "Saving..."}
        </p>
      )}

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
