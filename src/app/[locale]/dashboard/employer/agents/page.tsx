import { connection } from "next/server";

import { requireDashboardRole } from "@/lib/auth/require-dashboard-role";
import { AgentsGrid } from "@/components/dashboard/AgentsGrid";

export const instant = false;

type Props = { params: Promise<{ locale: string }> };

export default async function AgentsPage({ params }: Props) {
  const { locale } = await params;
  await connection();
  await requireDashboardRole(locale, "employer");

  return <AgentsGrid role="employer" isFa={locale === "fa"} />;
}
