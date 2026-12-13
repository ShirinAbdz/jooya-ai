import { redirect } from "next/navigation";
import { getCurrentRole, getCurrentUser } from "@/lib/auth/current-user";

type DashboardRole = "seeker" | "employer";

export async function requireDashboardRole(
  locale: string,
  requiredRole: DashboardRole,
) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: profile, error } = await getCurrentRole(user.id);

  if (error || !profile) {
    redirect(`/${locale}/login?error=profile_not_found`);
  }

  const actualRole: DashboardRole =
    profile.role === "employer" ? "employer" : "seeker";

  if (actualRole !== requiredRole) {
    redirect(`/${locale}/dashboard/${actualRole}`);
  }
}
