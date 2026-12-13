
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/client";

type Props = {
  jobId: string;
  locale: string;
};

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function ApplyJobForm({ jobId, locale }: Props) {
  const router = useRouter();
  const isFa = locale === "fa";

  const [coverLetter, setCoverLetter] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "submitting") return;

    setStatus("submitting");
    setMessage("");

    const supabase = createClient();

    try {
      const {
        data: { user },
        error: authError,
      } = await getSessionUser(supabase);

      if (authError || !user) {
        router.push(`/${locale}/login`);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (profile?.role !== "seeker") {
        setStatus("error");
        setMessage(
          isFa
            ? "فقط کارجویان می‌توانند برای این موقعیت درخواست ارسال کنند."
            : "Only job seekers can apply for this position.",
        );
        return;
      }

      const { error: insertError } = await supabase
        .from("applications")
        .insert({
          job_id: jobId,
          seeker_id: user.id,
          cover_letter: coverLetter.trim() || null,
          status: "pending",
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setStatus("error");
          setMessage(
            isFa
              ? "قبلاً برای این موقعیت درخواست فرستاده‌ای."
              : "You have already applied for this job.",
          );
          return;
        }

        if (insertError.code === "42501") {
          setStatus("error");
          setMessage(
            isFa
              ? "اجازه ارسال درخواست برای این آگهی را نداری."
              : "You are not allowed to apply for this job.",
          );
          return;
        }

        throw insertError;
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
            className="w-full rounded-xl bg-primary px-5 py-3 font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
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
