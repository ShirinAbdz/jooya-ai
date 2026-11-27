import { connection } from "next/server";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type LoginPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LoginPage({ params }: LoginPageProps) {
  await connection();

  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role === "seeker") {
      redirect(`/${locale}/dashboard/seeker`);
    }

    if (profile?.role === "employer") {
      redirect(`/${locale}/dashboard/employer`);
    }
  }

  return (
    <AuthShell
      title="به جویا خوش آمدید"
      subtitle="برای ادامه وارد حساب کاربری‌ات شو."
      footer={
        <>
          هنوز حساب نداری؟{" "}
          <Link href="/signup" className="font-medium text-primary">
            ثبت‌نام کن
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
