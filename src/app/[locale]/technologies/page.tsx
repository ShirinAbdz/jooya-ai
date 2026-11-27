import { Code2 } from "lucide-react";
import { TechGrid } from "@/components/technologies/TechGrid";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function TechnologiesPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";

  return (
    <main className="bg-brand-soft flex-1">
      <div className="container mx-auto max-w-5xl px-4 py-14">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Code2 className="size-6" />
          </span>
          <h1 className="text-3xl font-bold">
            {isFa ? "تکنولوژی‌های پرطرفدار" : "Popular technologies"}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {isFa
              ? "با مهارت‌های مهم و پرتقاضای بازار کار آشنا شو و فرصت شغلی مرتبط پیدا کن."
              : "Explore the most in-demand skills and find the roles that use them."}
          </p>
        </div>

        <TechGrid locale={locale} />
      </div>
    </main>
  );
}
