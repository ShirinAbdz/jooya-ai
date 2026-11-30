import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  Sparkles,
  BriefcaseBusiness,
  Building2,
  ArrowUpLeft,
  Armchair,
  Building,
  FileText,
  ScanSearch,
} from "lucide-react";
import { AgentsSection } from "@/components/landing/AgentsSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
export const instant = false;

const features = [
  { icon: Building, fa: "کارفرمایان فعال", en: "Active employers" },
  { icon: FileText, fa: "انتخاب رزومه حرفه‌ای", en: "Professional resumes" },
  { icon: ScanSearch, fa: "سازگار با ATS", en: "ATS-friendly" },
];

export default async function Home() {
  const t = await getTranslations("HomePage");
  const isFa = (await getLocale()) === "fa";

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="bg-brand-soft relative overflow-hidden">
        <div className="container mx-auto grid items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-2">
          <div className="text-center lg:text-start">
            <h1 className="text-4xl font-bold leading-[1.4] tracking-tight sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground lg:max-w-lg">
              {t("subtitle")}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              {t("description")}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/signup"
                className="rounded-full bg-primary px-7 py-3 text-sm font-medium text-primary-foreground shadow-md shadow-primary/30 hover:opacity-90"
              >
                {t("getStarted")}
              </Link>
              <Link
                href="/jobs"
                className="rounded-full border bg-card px-7 py-3 text-sm font-medium hover:bg-accent"
              >
                {t("exploreJobs")}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto flex h-72 w-full max-w-md items-center justify-center sm:h-96">
            <div className="absolute inset-6 rounded-[3rem] bg-gradient-to-br from-primary/20 via-primary/5 to-transparent" />
            <div className="relative flex size-56 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-2xl shadow-primary/30 sm:size-64">
              <Armchair className="size-28 sm:size-32" strokeWidth={1.4} />
              <span className="absolute -bottom-4 -start-4 flex size-16 items-center justify-center rounded-2xl bg-card text-primary shadow-lg">
                <BriefcaseBusiness className="size-8" />
              </span>
              <span className="absolute -end-4 -top-4 flex size-14 items-center justify-center rounded-2xl bg-card text-primary shadow-lg">
                <Sparkles className="size-7" />
              </span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 pb-14">
          <div className="grid gap-4 sm:grid-cols-3">
            {features.map(({ icon: Icon, fa, en }) => (
              <div
                key={en}
                className="flex items-center justify-center gap-3 rounded-2xl border bg-card/80 p-5 backdrop-blur"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="font-medium">{isFa ? fa : en}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Selection */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-2xl font-bold sm:text-3xl">
            {t("chooseRole")}
          </h2>

          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <div className="rounded-3xl border bg-card p-8 transition-shadow hover:shadow-lg hover:shadow-primary/10">
              <BriefcaseBusiness size={36} className="mb-6 text-primary" />

              <h3 className="text-xl font-bold">{t("seekerTitle")}</h3>

              <p className="mt-4 min-h-16 text-sm leading-7 text-muted-foreground">
                {t("seekerDescription")}
              </p>

              <Link
                href="/signup"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                {t("seekerCta")}
                <ArrowUpLeft size={16} />
              </Link>
            </div>

            <div className="rounded-3xl border bg-card p-8 transition-shadow hover:shadow-lg hover:shadow-primary/10">
              <Building2 size={36} className="mb-6 text-primary" />

              <h3 className="text-xl font-bold">{t("employerTitle")}</h3>

              <p className="mt-4 min-h-16 text-sm leading-7 text-muted-foreground">
                {t("employerDescription")}
              </p>

              <Link
                href="/signup"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                {t("employerCta")}
                <ArrowUpLeft size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <AgentsSection />
      <HowItWorksSection />
      <BenefitsSection />
    </main>
  );
}
