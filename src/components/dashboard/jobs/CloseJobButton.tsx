"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { createClient, getSessionUser } from "@/lib/supabase/client";

export function CloseJobButton({ jobId }: { jobId: string }) {
  const t = useTranslations("EmployerJobs");
  const isRTL = useLocale() === "fa";
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const requestLock = useRequestLock();

  async function closeJob() {
    if (
      !requestLock.acquire(() =>
        toast.info(
          isRTL
            ? "لطفاً صبر کن تا درخواست فعلی تمام شود."
            : "Please wait for the current request to finish.",
        ),
      )
    ) {
      return;
    }

    if (!window.confirm(t("closeConfirm"))) {
      requestLock.release();
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await getSessionUser(supabase);

      if (authError || !user) {
        throw new Error("Unauthenticated");
      }

      const { data, error } = await supabase
        .from("jobs")
        .update({ status: "closed", updated_at: new Date().toISOString() })
        .eq("id", jobId)
        .eq("employer_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("Job was not found or is not owned by user");

      toast.success(t("closeSuccess"));
      router.refresh();
    } catch (error) {
      console.error("Close job error:", error);
      toast.error(t("closeError"));
    } finally {
      setIsLoading(false);
      requestLock.release();
    }
  }

  return (
    <Button
      type="button"
      variant="destructive"
      isLoading={isLoading}
      onClick={closeJob}
    >
      {t("closeJob")}
    </Button>
  );
}
