import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import {
  Sparkles,
  BriefcaseBusiness,
  Building2,
  ArrowUpLeft,
  Building,
  FileText,
  ScanSearch,
} from "lucide-react";
import { AgentsSection } from "@/components/landing/AgentsSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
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
          <div className="fade-up text-center lg:text-start">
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
                className="rounded-full bg-brand-gradient px-7 py-3 text-sm font-medium text-white shadow-md shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40"
              >
                {t("getStarted")}
              </Link>
              <Link
                href="/jobs"
                className="rounded-full border bg-card px-7 py-3 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent"
              >
                {t("exploreJobs")}
              </Link>
            </div>
          </div>

          <div
            className="fade-up relative mx-auto flex w-full max-w-md items-center justify-center"
            style={{ animationDelay: "150ms" }}
          >
            <div className="absolute inset-10 rounded-full bg-brand-gradient opacity-25 blur-3xl" />
            <Image
              src="/hero-chair.png"
              alt=""
              width={560}
              height={570}
              priority
              sizes="(min-width: 1024px) 448px, 80vw"
              className={`animate-float relative h-auto w-full max-w-[22rem] drop-shadow-2xl ${
                isFa ? "" : "image-flip-ltr"
              }`}
            />
            <span
              className="animate-float absolute -bottom-2 start-2 flex size-16 items-center justify-center rounded-2xl bg-card text-primary shadow-lg"
              style={{ animationDelay: "1.2s" }}
            >
              <BriefcaseBusiness className="size-8" />
            </span>
            <span
              className="animate-float absolute end-2 top-4 flex size-14 items-center justify-center rounded-2xl bg-card text-primary shadow-lg"
              style={{ animationDelay: "0.6s" }}
            >
              <Sparkles className="size-7" />
            </span>
          </div>
        </div>

        <div className="container mx-auto px-4 pb-14">
          <div className="grid gap-4 sm:grid-cols-3">
            {features.map(({ icon: Icon, fa, en }) => (
              <div
                key={en}
                className="hover-lift flex items-center justify-center gap-3 rounded-2xl border bg-card/80 p-5 backdrop-blur"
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
      <ScrollReveal>
        <section className="bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-2xl font-bold sm:text-3xl">
              {t("chooseRole")}
            </h2>

            <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
              <div className="hover-lift rounded-3xl border bg-card p-8">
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

              <div className="hover-lift rounded-3xl border bg-card p-8">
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
      </ScrollReveal>
      <ScrollReveal>
        <AgentsSection />
      </ScrollReveal>
      <ScrollReveal>
        <HowItWorksSection />
      </ScrollReveal>
      <ScrollReveal>
        <BenefitsSection />
      </ScrollReveal>
    </main>
  );
}
