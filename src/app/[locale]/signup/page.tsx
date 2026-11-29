import { getTranslations } from "next-intl/server";

import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/SignupForm";
import { Link } from "@/i18n/navigation";

export default async function SignupPage() {
  const t = await getTranslations("Auth");

  return (
    <AuthShell
      wide
      title={t("signupTitle")}
      subtitle={t("signupSubtitle")}
      footer={
        <>
          {t("haveAccount")}{" "}
          <Link href="/login" className="font-medium text-primary">
            {t("loginLink")}
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
