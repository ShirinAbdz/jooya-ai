import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";
import { Link } from "@/i18n/navigation";

export default function SignupPage() {
  return (
    <AuthShell
      wide
      title="ثبت‌نام در جویا"
      subtitle="در کمتر از یک دقیقه حساب خودت رو بساز."
      footer={
        <>
          قبلاً ثبت‌نام کردی؟{" "}
          <Link href="/login" className="font-medium text-primary">
            وارد شو
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
