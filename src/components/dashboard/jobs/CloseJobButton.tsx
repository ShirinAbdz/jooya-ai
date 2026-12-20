"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createClient, getSessionUser } from "@/lib/supabase/client";

export function CloseJobButton({ jobId }: { jobId: string }) {
  const t = useTranslations("EmployerJobs");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function closeJob() {
    if (isLoading || !window.confirm(t("closeConfirm"))) return;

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
