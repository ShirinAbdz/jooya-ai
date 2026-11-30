import { Eye, HeartHandshake, Rocket } from "lucide-react";
import { Link } from "@/i18n/navigation";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

const team = [
  { fa: "نیلوفر", en: "Niloofar" },
  { fa: "آرمان", en: "Arman" },
  { fa: "مهسا", en: "Mahsa" },
  { fa: "پارسا", en: "Parsa" },
];

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";
  const k = isFa ? "fa" : "en";

  const values = [
    {
      icon: Rocket,
      title: isFa ? "ماموریت ما" : "Our mission",
      text: isFa
        ? "ساختن آینده‌ای که پیدا کردن شغل مناسب برای همه ساده و عادلانه باشد."
        : "Make finding the right job simple and fair for everyone.",
    },
    {
      icon: Eye,
      title: isFa ? "دیدگاه ما" : "Our vision",
      text: isFa
        ? "پیوند هوشمند بین استعدادها و فرصت‌ها با کمک هوش مصنوعی."
        : "An intelligent bridge between talent and opportunity, powered by AI.",
    },
    {
      icon: HeartHandshake,
      title: isFa ? "ارزش‌های ما" : "Our values",
      text: isFa
        ? "شفافیت، احترام به حریم خصوصی و تمرکز بر تجربه کاربر."
        : "Transparency, respect for privacy and a focus on user experience.",
    },
  ];

  return (
    <main className="flex-1">
      <section className="bg-brand-soft">
        <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">
            {isFa ? "درباره جویا" : "About Jooya"}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-muted-foreground">
            {isFa
              ? "با ایجاد فرصت‌های برابر آینده‌ای شغلی بهتری می‌سازیم."
              : "We are building a better career future by creating equal opportunities."}
          </p>

          <div className="mt-10 flex justify-center -space-x-3 rtl:space-x-reverse">
            {team.map((m) => (
              <span
                key={m.en}
                className="flex size-20 items-center justify-center rounded-full border-4 border-background bg-gradient-to-br from-primary/80 to-primary text-xl font-bold text-primary-foreground shadow-md"
                title={m[k]}
              >
                {m[k].charAt(0)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto max-w-5xl px-4 py-14">
        <div className="grid gap-5 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border bg-card p-6 shadow-sm shadow-primary/5">
              <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-primary p-8 text-center text-primary-foreground">
          <h2 className="text-xl font-bold">
            {isFa ? "با ما در تماس باش" : "Get in touch"}
          </h2>
          <p className="mt-2 text-sm opacity-90">
            {isFa ? "سوال یا پیشنهادی داری؟ خوشحال می‌شیم بشنویم." : "Have a question or an idea? We would love to hear it."}
          </p>
          <Link
            href="/signup"
            className="mt-5 inline-flex rounded-full bg-background px-6 py-2.5 text-sm font-medium text-primary hover:opacity-90"
          >
            {isFa ? "تماس" : "Contact"}
          </Link>
        </div>
      </section>
    </main>
  );
}
