import { connection } from "next/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import { EmployerAgentsWorkspace } from "@/components/dashboard/EmployerAgentsWorkspace";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function AgentsPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "employer");

  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return null;

  const { data: jobs, error: jobsError } = await supabase
    .from("jobs")
    .select("id, title")
    .eq("employer_id", user.id)
    .order("created_at", { ascending: false });

  let applications: { id: string; label: string }[] = [];
  let dataLoadError = Boolean(jobsError);
  const jobIds = (jobs ?? []).map((job) => job.id);

  if (jobIds.length > 0 && !jobsError) {
    const { data, error } = await supabase
      .from("applications")
      .select("id, job_id, created_at")
      .in("job_id", jobIds)
      .not("resume_parsed", "is", null)
      .order("created_at", { ascending: false })
      .limit(100);

    dataLoadError ||= Boolean(error);
    if (data) {
      const jobTitles = new Map((jobs ?? []).map((job) => [job.id, job.title]));
      applications = data.map((application) => ({
        id: application.id,
        label: `${jobTitles.get(application.job_id) ?? ""} · ${new Intl.DateTimeFormat(locale).format(new Date(application.created_at))}`,
      }));
    }
  }

  return (
    <EmployerAgentsWorkspace
      jobs={jobs ?? []}
      applications={applications}
      dataLoadError={dataLoadError}
    />
  );
}
