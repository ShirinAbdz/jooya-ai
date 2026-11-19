import type { ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type DashboardLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function DashboardLayout({
  children,
  params,
}: DashboardLayoutProps) {
  // Dashboard depends on the current authenticated user.
  // Render it at request time instead of prerendering it.
  await connection();

  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  console.log("DASHBOARD AUTH:", {
    hasUser: Boolean(user),
    authError: authError?.message ?? null,
  });

  if (!user) redirect(`/${locale}/login`);

  return <DashboardShell>{children}</DashboardShell>;
}
