import { notFound } from "next/navigation";
// import { connection } from "next/server";
import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import JobForm from "@/components/dashboard/jobs/JobForm";
export const instant = false;
type Props = {
  params: Promise<{
    locale: string;
    id: string;
  }>;
};

export default async function EditJobPage({ params }: Props) {
  const { locale, id } = await params;
  // await connection();
  await requireDashboardRole(locale, "employer");

  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) {
    notFound();
  }

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("employer_id", user.id)
    .maybeSingle();

  if (error || !job) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {locale === "fa" ? "ویرایش آگهی شغلی" : "Edit Job Listing"}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {locale === "fa"
            ? "اطلاعات آگهی شغلی خود را ویرایش کنید."
            : "Update your job listing information."}
        </p>
      </div>

      <JobForm locale={locale} initialData={job} />
    </div>
  );
}
