import { FileText, BriefcaseBusiness, Bot, UserRound } from "lucide-react";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
type Props = {
  params: Promise<{ locale: string }>;
};

const stats = {
  fa: [
    { title: "رزومه‌های من", value: "2", icon: FileText },
    { title: "درخواست‌های شغلی", value: "8", icon: BriefcaseBusiness },
    { title: "ایجنت‌های فعال", value: "4", icon: Bot },
    { title: "تکمیل پروفایل", value: "65%", icon: UserRound },
  ],
  en: [
    { title: "My Resumes", value: "2", icon: FileText },
    { title: "Job Applications", value: "8", icon: BriefcaseBusiness },
    { title: "Active Agents", value: "4", icon: Bot },
    { title: "Profile Completion", value: "65%", icon: UserRound },
  ],
};

export default async function SeekerDashboardPage({ params }: Props) {
  const { locale } = await params;
  await requireDashboardRole(locale, "seeker");
  const isRTL = locale === "fa";
  const currentStats = stats[isRTL ? "fa" : "en"];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold">
          {isRTL ? "داشبورد کارجو" : "Job Seeker Dashboard"}
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {isRTL
            ? "وضعیت رزومه‌ها و فعالیت‌های شغلی خودت رو دنبال کن."
            : "Track your resumes and job search activity."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {currentStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-xl border bg-card p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <Icon className="text-primary" size={20} />
              </div>

              <p className="mt-4 text-3xl font-bold">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h3 className="font-semibold">
          {isRTL ? "شروع کار با جویا" : "Get Started with Jooya"}
        </h3>

        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {isRTL
            ? "رزومه خودت رو بارگذاری کن تا ایجنت‌های هوشمند جویا بتونن در تحلیل رزومه و پیدا کردن فرصت‌های شغلی مناسب کمکت کنن."
            : "Upload your resume so Jooya's AI agents can help analyze it and find suitable job opportunities."}
        </p>
      </div>
    </div>
  );
}
