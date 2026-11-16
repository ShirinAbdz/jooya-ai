import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  Sparkles,
  BriefcaseBusiness,
  Building2,
  ArrowUpLeft,
} from "lucide-react";
import { AgentsSection } from "@/components/landing/AgentsSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
export const instant = false;

export default async function Home() {
  const t = await getTranslations("HomePage");

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div className="container mx-auto px-4 py-24 text-center sm:py-32">
          <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border bg-muted/50 px-4 py-2 text-sm">
            <Sparkles size={16} className="text-primary" />
            <span>Jooya AI</span>
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl">
            {t("title")}
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {t("subtitle")}
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            {t("description")}
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/jobs"
              className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {t("exploreJobs")}
            </Link>

            <Link
              href="/signup"
              className="rounded-lg border px-6 py-3 text-sm font-medium hover:bg-accent"
            >
              {t("getStarted")}
            </Link>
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
            <div className="rounded-2xl border bg-card p-8 transition-shadow hover:shadow-lg">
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

            <div className="rounded-2xl border bg-card p-8 transition-shadow hover:shadow-lg">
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
