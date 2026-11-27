import { ShieldCheck } from "lucide-react";
import { PrivacyAccordion } from "@/components/privacy/PrivacyAccordion";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";

  return (
    <main className="bg-brand-soft flex-1">
      <div className="container mx-auto max-w-2xl px-4 py-14 text-center">
        <span className="mx-auto mb-6 flex size-24 items-center justify-center rounded-full bg-primary/10 text-primary">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <ShieldCheck className="size-8" />
          </span>
        </span>
        <h1 className="text-3xl font-bold">
          {isFa ? "حریم خصوصی در جویا" : "Privacy at Jooya"}
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          {isFa
            ? "ما به حریم خصوصی شما اهمیت می‌دهیم و اطلاعات شما را به صورت امن نگهداری می‌کنیم."
            : "We care about your privacy and keep your information safe and secure."}
        </p>

        <PrivacyAccordion isFa={isFa} />
      </div>
    </main>
  );
}
