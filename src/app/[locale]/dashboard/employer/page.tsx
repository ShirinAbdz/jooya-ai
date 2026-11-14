import { BriefcaseBusiness, Users, Bot, FileText } from "lucide-react";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";

type Props = {
  params: Promise<{ locale: string }>;
};

const stats = {
  fa: [
    { title: "آگهی‌های فعال", value: "5", icon: BriefcaseBusiness },
    { title: "کاندیداها", value: "32", icon: Users },
    { title: "رزومه‌های بررسی‌شده", value: "18", icon: FileText },
    { title: "ایجنت‌های فعال", value: "4", icon: Bot },
  ],
  en: [
    { title: "Active Jobs", value: "5", icon: BriefcaseBusiness },
    { title: "Candidates", value: "32", icon: Users },
    { title: "Reviewed Resumes", value: "18", icon: FileText },
    { title: "Active Agents", value: "4", icon: Bot },
  ],
};

export default async function EmployerDashboardPage({ params }: Props) {
  const { locale } = await params;

  await requireDashboardRole(locale, "employer");

  const isRTL = locale === "fa";
  const currentStats = stats[isRTL ? "fa" : "en"];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold">
          {isRTL ? "داشبورد کارفرما" : "Employer Dashboard"}
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          {isRTL
            ? "وضعیت آگهی‌های شغلی و فرایند استخدام خودت رو مدیریت کن."
            : "Manage your job posts and hiring process."}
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
          {isRTL ? "شروع استخدام هوشمند" : "Start Smart Hiring"}
        </h3>

        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {isRTL
            ? "اولین آگهی شغلی خودت رو ایجاد کن تا ایجنت‌های جویا در پیدا کردن و ارزیابی کاندیداهای مناسب کمکت کنن."
            : "Create your first job post so Jooya's AI agents can help find and evaluate suitable candidates."}
        </p>
      </div>
    </div>
  );
}
