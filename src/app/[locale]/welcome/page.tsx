import { Mascot } from "@/components/shared/Mascot";
import { Link } from "@/i18n/navigation";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function WelcomePage({ params }: Props) {
  const { locale } = await params;
  const isFa = locale === "fa";

  return (
    <main className="bg-brand-soft flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-xl shadow-primary/5">
        <Mascot />
        <h1 className="mt-6 text-2xl font-bold">
          {isFa ? "خوش آمدی به جویا!" : "Welcome to Jooya!"}
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {isFa
            ? "بیا پروفایل خودت را تکمیل کنیم تا بهترین فرصت‌ها را برایت پیدا کنیم."
            : "Let's complete your profile so we can find the best opportunities for you."}
        </p>
        <div className="mt-6 flex justify-center gap-1.5" aria-hidden>
          <span className="h-1.5 w-6 rounded-full bg-primary" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary/30" />
          <span className="h-1.5 w-1.5 rounded-full bg-primary/30" />
        </div>
        <Link
          href="/dashboard/seeker/profile"
          className="mt-6 inline-flex rounded-full bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-md shadow-primary/30 hover:opacity-90"
        >
          {isFa ? "شروع کنیم" : "Let's start"}
        </Link>
      </div>
    </main>
  );
}
