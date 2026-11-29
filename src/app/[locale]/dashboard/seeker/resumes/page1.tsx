import { connection } from "next/server";
import { FileText, LayoutTemplate } from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { PageTitle, Surface } from "@/components/shared/Surface";
import { ResumeUploader } from "@/components/dashboard/ResumeUploader";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function ResumesPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");
  const isFa = locale === "fa";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: resumes } = user
    ? await supabase
        .from("resumes")
        .select("id, created_at")
        .eq("seeker_id", user.id)
        .order("created_at", { ascending: false })
    : { data: null };

  const templates = isFa
    ? ["مدرن", "کلاسیک", "مینیمال", "خلاق"]
    : ["Modern", "Classic", "Minimal", "Creative"];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageTitle
        title={isFa ? "رزومه حرفه‌ای خود را بسازید" : "Build your professional resume"}
        subtitle={
          isFa
            ? "با قالب‌های متنوع و سازگار با ATS رزومه بساز یا فایل خودت رو آپلود کن."
            : "Create an ATS-friendly resume from a template, or upload your own."
        }
      />

      <ResumeUploader isFa={isFa} />

      {resumes && resumes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">
            {isFa ? "رزومه‌های من" : "My resumes"}
          </h2>
          {resumes.map((r) => (
            <Surface key={r.id} className="flex items-center gap-3 p-4">
              <FileText className="size-5 text-primary" />
              <span className="text-sm">
                {isFa ? "رزومه" : "Resume"} ·{" "}
                {new Date(r.created_at).toLocaleDateString(isFa ? "fa-IR" : "en-US")}
              </span>
            </Surface>
          ))}
        </section>
      )}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-semibold">
          <LayoutTemplate className="size-4 text-primary" />
          {isFa ? "مشاهده قالب‌های پیشنهادی" : "Suggested templates"}
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {templates.map((name, i) => (
            <Surface key={name} className="space-y-3 p-3">
              <div className="space-y-2 rounded-xl bg-muted/60 p-3">
                <div className="h-2 w-1/2 rounded bg-primary/60" />
                <div className="h-1.5 w-full rounded bg-foreground/10" />
                <div className="h-1.5 w-4/5 rounded bg-foreground/10" />
                <div className="h-1.5 w-full rounded bg-foreground/10" />
                <div className={`h-12 rounded ${i % 2 ? "bg-primary/15" : "bg-foreground/5"}`} />
              </div>
              <p className="text-center text-sm font-medium">{name}</p>
            </Surface>
          ))}
        </div>
      </section>
    </div>
  );
}
