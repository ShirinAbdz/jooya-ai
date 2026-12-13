
import { getTranslations } from "next-intl/server";
import {
  Zap,
  Target,
  ShieldCheck,
  Users,
} from "lucide-react";

const benefits = [
  { key: "smart", icon: Zap },
  { key: "personalized", icon: Target },
  { key: "transparent", icon: ShieldCheck },
  { key: "connected", icon: Users },
];

export async function BenefitsSection() {
  const t = await getTranslations("Benefits");

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ key, icon: Icon }) => (
            <article
              key={key}
              className="group hover-lift rounded-2xl border bg-card p-6"
            >
              <Icon size={30} className="mb-5 text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
              <h3 className="font-bold">{t(`${key}Title`)}</h3>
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
