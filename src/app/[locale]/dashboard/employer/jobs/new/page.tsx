import Link from "next/link";
import { ArrowRight } from "lucide-react";

import JobForm from "@/components/dashboard/jobs/JobForm";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function NewJobPage({ params }: Props) {
  const { locale } = await params;

  await requireDashboardRole(locale, "employer");

  const isRTL = locale === "fa";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/dashboard/employer`}
          className="flex size-9 items-center justify-center rounded-lg border hover:bg-muted"
          aria-label={isRTL ? "بازگشت" : "Go back"}
        >
          <ArrowRight
            size={18}
            className={isRTL ? "" : "rotate-180"}
          />
        </Link>

        <div>
          <h1 className="text-2xl font-bold">
            {isRTL ? "ایجاد آگهی شغلی جدید" : "Create a New Job"}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {isRTL
              ? "اطلاعات موقعیت شغلی را وارد و آگهی خود را منتشر کنید."
              : "Enter the job details and publish your listing."}
          </p>
        </div>
      </div>

      <JobForm locale={locale} />
    </div>
  );
}