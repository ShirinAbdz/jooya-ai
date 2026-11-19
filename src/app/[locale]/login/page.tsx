import { connection } from "next/server";
import { redirect } from "next/navigation";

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
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold">ورود به جویا</h1>
          <p className="text-sm text-muted-foreground">
            برای ادامه وارد حساب کاربری‌ات شو.
          </p>
        </div>

        <LoginForm />

        <p className="text-center text-sm text-muted-foreground">
          هنوز حساب نداری؟{" "}
          <Link href="/signup" className="font-medium text-primary">
            ثبت‌نام کن
          </Link>
        </p>
      </div>
    </main>
  );
}
