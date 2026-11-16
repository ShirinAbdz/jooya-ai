import { LoginForm } from "@/components/auth/LoginForm";
import { Link } from "@/i18n/navigation";
export const instant = false;


export default function LoginPage() {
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
