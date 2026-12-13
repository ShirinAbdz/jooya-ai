import Image from "next/image";
import { PrivacyAccordion } from "@/components/privacy/PrivacyAccordion";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";

  return (
    <main className="bg-brand-soft flex-1">
      <div className="container mx-auto max-w-2xl px-4 py-14 text-center">
        <div className="relative mx-auto mb-6 size-32">
          <div className="absolute inset-3 rounded-full bg-brand-gradient opacity-25 blur-2xl" />
          <Image
            src="/security.png"
            alt=""
            width={128}
            height={128}
            className="animate-float-slow relative h-full w-full object-contain drop-shadow-xl"
          />
        </div>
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
