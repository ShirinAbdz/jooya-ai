
import { EmployerProfileForm } from "@/components/dashboard/EmployerProfileForm";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function EmployerProfilePage({ params }: Props) {
  const { locale } = await params;

  await requireDashboardRole(locale, "employer");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          {locale === "fa" ? "پروفایل شرکت" : "Company Profile"}
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {locale === "fa"
            ? "اطلاعات شرکتت رو تکمیل کن تا کارجوها بهتر با کسب‌وکارت آشنا بشن."
            : "Complete your company information so candidates can learn about your business."}
        </p>
      </div>

      <EmployerProfileForm locale={locale} />
    </div>
  );
}
