
import { SignupForm } from "@/components/auth/SignupForm";
import { Link } from "@/i18n/navigation";

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold">ساخت حساب کاربری</h1>
          <p className="text-sm text-muted-foreground">
            برای شروع استفاده از جویا ثبت‌نام کن.
          </p>
        </div>

        <SignupForm />

        <p className="text-center text-sm text-muted-foreground">
          قبلاً ثبت‌نام کردی؟{" "}
          <Link href="/login" className="font-medium text-primary">
            وارد شو
          </Link>
        </p>
      </div>
    </main>
  );
}
