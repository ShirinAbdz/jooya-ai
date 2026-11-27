import Link from "next/link";
import { connection } from "next/server";
import {
  FileText,
  BriefcaseBusiness,
  UserRound,
  Bookmark,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { Surface, IconTile } from "@/components/shared/Surface";
import { JobRow } from "@/components/shared/JobRow";
import { sampleJobs } from "@/lib/sample/data";

export const instant = false;

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SeekerDashboardPage({ params }: Props) {
  const { locale } = await params;

  await connection();
  await requireDashboardRole(locale, "seeker");

  const isRTL = locale === "fa";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const fullName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ?? "";

  const [{ count: applicationCount }, { count: savedCount }] =
    user
      ? await Promise.all([
          supabase
            .from("applications")
            .select("id", { count: "exact", head: true })
            .eq("seeker_id", user.id),
          supabase
            .from("saved_jobs")
            .select("id", { count: "exact", head: true })
            .eq("seeker_id", user.id),
        ])
      : [{ count: 0 }, { count: 0 }];

  const fmt = new Intl.NumberFormat(isRTL ? "fa-IR" : "en-US");

  const stats = [
    {
      title: isRTL ? "درخواست‌های ارسال‌شده" : "Applications sent",
      value: fmt.format(applicationCount ?? 0),
      icon: BriefcaseBusiness,
    },
    {
      title: isRTL ? "آگهی‌های ذخیره‌شده" : "Saved jobs",
      value: fmt.format(savedCount ?? 0),
      icon: Bookmark,
    },
    {
      title: isRTL ? "تکمیل پروفایل" : "Profile completion",
      value: `${fmt.format(65)}${isRTL ? "٪" : "%"}`,
      icon: UserRound,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground shadow-md shadow-primary/30">
          {(fullName || (isRTL ? "ک" : "U")).charAt(0)}
        </span>
        <div>
          <h2 className="text-2xl font-bold">
            {isRTL
              ? `سلام${fullName ? ` ${fullName}` : ""}!`
              : `Hello${fullName ? ` ${fullName}` : ""}!`}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRTL
              ? "به دنیای فرصت‌های شغلی خوش آمدی."
              : "Welcome to your world of opportunities."}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Surface key={stat.title}>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <IconTile className="size-9">
                  <Icon size={18} />
                </IconTile>
              </div>
              <p className="mt-4 text-3xl font-bold">{stat.value}</p>
            </Surface>
          );
        })}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-4 text-primary" />
            {isRTL ? "پیشنهادهای ویژه برای شما" : "Picked for you"}
          </h3>
          <Link
            href={`/${locale}/dashboard/seeker/recommendations`}
            className="flex items-center gap-1 text-sm text-primary hover:underline"
          >
            {isRTL ? "مشاهده همه" : "View all"}
            <ArrowLeft size={14} className={isRTL ? "" : "rotate-180"} />
          </Link>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {sampleJobs.slice(0, 2).map((job) => (
            <JobRow key={job.id} job={job} locale={locale} />
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href={`/${locale}/dashboard/seeker/saved-jobs`}>
          <Surface className="flex items-center justify-between transition-colors hover:bg-accent">
            <div className="flex items-center gap-4">
              <IconTile className="size-12">
                <Bookmark size={22} />
              </IconTile>
              <div>
                <h3 className="font-semibold">
                  {isRTL ? "آگهی‌های ذخیره‌شده" : "Saved Jobs"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isRTL
                    ? "آگهی‌هایی که ذخیره کرده‌ای ببین."
                    : "View the jobs you saved for later."}
                </p>
              </div>
            </div>
            <ArrowLeft size={20} className={isRTL ? "" : "rotate-180"} />
          </Surface>
        </Link>

        <Link href={`/${locale}/dashboard/seeker/resumes`}>
          <Surface className="flex items-center justify-between transition-colors hover:bg-accent">
            <div className="flex items-center gap-4">
              <IconTile className="size-12">
                <FileText size={22} />
              </IconTile>
              <div>
                <h3 className="font-semibold">
                  {isRTL ? "رزومه‌ساز" : "Resume builder"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isRTL
                    ? "رزومه‌ات رو آپلود یا از قالب بساز."
                    : "Upload a resume or start from a template."}
                </p>
              </div>
            </div>
            <ArrowLeft size={20} className={isRTL ? "" : "rotate-180"} />
          </Surface>
        </Link>
      </div>
    </div>
  );
}
