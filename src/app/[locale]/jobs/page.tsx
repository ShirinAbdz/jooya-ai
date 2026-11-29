import { BriefcaseBusiness } from "lucide-react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import JobBrowser from "@/components/jobs/JobBrowser";
import type { PublicJob } from "@/components/jobs/types";
export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function JobsPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";
  await connection();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("public_jobs")
    .select("*")
    .order("published_at", { ascending: false });

  const jobs = (data ?? []) as PublicJob[];

  return (
    <main className="bg-brand-soft flex-1">
      <div className="container mx-auto min-h-screen px-4 py-12">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <BriefcaseBusiness className="size-6 text-primary" />
          </div>

          <h1 className="text-3xl font-bold">
            {isFa ? "فرصت‌های شغلی" : "Explore Jobs"}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            {isFa
              ? "فرصت‌های شغلی جدید رو پیدا کن و موقعیت مناسب خودت رو انتخاب کن."
              : "Discover new opportunities and find the right role for you."}
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-destructive/30 p-6 text-sm text-destructive">
            {isFa
              ? "دریافت آگهی‌ها با خطا مواجه شد. لطفاً دوباره تلاش کن."
              : "Something went wrong while loading jobs. Please try again."}
          </div>
        ) : (
          <JobBrowser jobs={jobs} locale={locale} />
        )}
      </div>
    </main>
  );
}
