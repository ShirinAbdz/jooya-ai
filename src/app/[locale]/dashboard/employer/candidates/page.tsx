import { connection } from "next/server";
import { Search } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { PageTitle } from "@/components/shared/Surface";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function CandidatesPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "employer");
  const isFa = locale === "fa";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageTitle
        title={isFa ? "کاندیداهای مناسب برای آگهی" : "Find suitable candidates"}
        subtitle={
          isFa
            ? "با ایجنت یابندهٔ کاندیدا، پروفایل‌های حرفه‌ای واقعی را بر اساس شرح شغل جستجو کن."
            : "Use Candidate Finder to search real professional profiles against a job description."
        }
      />
      <section className="flex flex-col items-center rounded-2xl border border-dashed p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Search className="size-5 text-muted-foreground" />
        </span>
        <p className="mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
          {isFa
            ? "نتیجهٔ نمونه نمایش داده نمی‌شود. جستجوی کاندیداها اطلاعات حرفه‌ای محدود را نشان می‌دهد و نام و راه ارتباطی افراد را پنهان نگه می‌دارد."
            : "Sample candidates are not shown. Candidate search returns limited professional details and hides names and contact information."}
        </p>
        <Link
          href="/dashboard/employer/agents#candidate-finder"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
        >
          {isFa ? "رفتن به یابندهٔ کاندیدا" : "Open Candidate Finder"}
        </Link>
      </section>
    </div>
  );
}
