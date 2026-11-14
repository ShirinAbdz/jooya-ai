
import { getTranslations } from "next-intl/server";
import {
  UserRound,
  Sparkles,
  Rocket,
} from "lucide-react";

const steps = [
  { key: "step1", icon: UserRound, number: "01" },
  { key: "step2", icon: Sparkles, number: "02" },
  { key: "step3", icon: Rocket, number: "03" },
];

export async function HowItWorksSection() {
  const t = await getTranslations("HowItWorks");

  return (
    <section className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {steps.map(({ key, icon: Icon, number }) => (
            <article
              key={key}
              className="rounded-2xl border bg-card p-7"
            >
              <div className="mb-6 flex items-center justify-between">
                <Icon size={32} className="text-primary" />
                <span className="text-3xl font-bold text-muted-foreground/30">
                  {number}
                </span>
              </div>

              <h3 className="text-lg font-bold">
                {t(`${key}Title`)}
              </h3>

              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {t(`${key}Description`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
