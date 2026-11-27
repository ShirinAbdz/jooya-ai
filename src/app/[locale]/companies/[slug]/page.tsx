import { Building2, Globe, MapPin, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { JobRow } from "@/components/shared/JobRow";
import { sampleJobs } from "@/lib/sample/data";

export const instant = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

// TODO: replace with a Supabase query on employer_profiles by slug.
export default async function CompanyPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";

  const stats = [
    { value: isFa ? "+۵۰۰" : "500+", label: isFa ? "کارمند" : "Employees" },
    { value: isFa ? "+۲۰" : "20+", label: isFa ? "پروژه" : "Projects" },
    { value: isFa ? "تهران" : "Tehran", label: isFa ? "موقعیت" : "Location" },
  ];

  return (
    <main className="flex-1">
      <div className="container mx-auto max-w-5xl px-4 py-10">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl border bg-card shadow-sm lg:grid-cols-2">
          <div className="flex h-64 items-center justify-center bg-gradient-to-br from-primary/25 via-primary/10 to-transparent lg:h-full lg:min-h-80">
            <Building2 className="size-32 text-primary/70" strokeWidth={1} />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
                T
              </span>
              <div>
                <h1 className="text-2xl font-bold">TechNova</h1>
                <p className="text-sm text-muted-foreground">
                  {isFa ? "شرکت پیشرو در فناوری" : "A leading technology company"}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              {isFa
                ? "ما محصولات دیجیتال مقیاس‌پذیر می‌سازیم و به دنبال استعدادهایی هستیم که با ما رشد کنند."
                : "We build scalable digital products and look for people who want to grow with us."}
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-muted/60 p-3 text-center">
                  <p className="font-bold text-primary">{s.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{isFa ? "تهران" : "Tehran"}</span>
              <span className="flex items-center gap-1.5"><Users className="size-3.5" />{isFa ? "۵۰۰+ نفر" : "500+ people"}</span>
              <span className="flex items-center gap-1.5"><Globe className="size-3.5" />technova.example</span>
            </div>
          </div>
        </div>

        <h2 className="mb-4 mt-10 text-xl font-bold">
          {isFa ? "موقعیت‌های شغلی باز" : "Open positions"}
        </h2>
        <div className="space-y-3">
          {sampleJobs.slice(0, 3).map((job) => (
            <JobRow key={job.id} job={{ ...job, company: "TechNova" }} locale={locale} />
          ))}
        </div>
        <Link href="/jobs" className="mt-6 inline-flex text-sm font-medium text-primary hover:underline">
          {isFa ? "مشاهده همه آگهی‌ها" : "View all jobs"}
        </Link>
      </div>
    </main>
  );
}
