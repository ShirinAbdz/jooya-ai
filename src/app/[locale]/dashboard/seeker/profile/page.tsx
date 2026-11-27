import { connection } from "next/server";
import { SeekerProfileForm } from "@/components/dashboard/SeekerProfileForm";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
export const instant = false;
type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SeekerProfilePage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "seeker");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          {locale === "fa" ? "پروفایل من" : "My Profile"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {locale === "fa"
            ? "اطلاعات حرفه‌ای خودت رو تکمیل کن تا فرصت‌های شغلی مناسب‌تری پیدا کنی."
            : "Complete your professional profile to find better job opportunities."}
        </p>
      </div>

      <SeekerProfileForm locale={locale} />
    </div>
  );
}
