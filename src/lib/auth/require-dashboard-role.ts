
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type DashboardRole = "seeker" | "employer";

export async function requireDashboardRole(
  locale: string,
  requiredRole: DashboardRole,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    redirect(`/${locale}/login?error=profile_not_found`);
  }

  const actualRole: DashboardRole =
    profile.role === "employer" ? "employer" : "seeker";

  if (actualRole !== requiredRole) {
    redirect(`/${locale}/dashboard/${actualRole}`);
  }
}
