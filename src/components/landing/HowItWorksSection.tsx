
import { getLocale, getTranslations } from "next-intl/server";
import { SectionHeading } from "./SectionHeading";

const steps = [
  { key: "step1", number: "01" },
  { key: "step2", number: "02" },
  { key: "step3", number: "03" },
];

export async function HowItWorksSection() {
  const t = await getTranslations("HowItWorks");

  return (
    <section className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <SectionHeading pill={(await getLocale()) === "fa" ? "مراحل" : "Steps"} title={t("title")} />
        <p className="-mt-6 mb-10 text-center text-sm text-muted-foreground">
          {t("description")}
        </p>

        <ol className="mx-auto max-w-3xl divide-y">
          {steps.map(({ key, number }) => (
            <li key={key} className="flex gap-6 py-6">
              <span className="border-s-2 border-primary ps-4 text-3xl font-bold text-primary">
                {number}
              </span>
              <div>
                <h3 className="text-lg font-bold">{t(`${key}Title`)}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {t(`${key}Description`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
