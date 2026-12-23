"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignupForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const locale = useLocale();
  const [message, setMessage] = useState<{
    text: string;
    type: "error" | "success";
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const requestLock = useRequestLock();
  const formId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "seeker",
    },
  });

  async function onSubmit(values: SignupInput) {
    if (
      !requestLock.acquire(() => {
        setMessage({ text: t("requestInProgress"), type: "error" });
      })
    ) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/${locale}/auth/callback`,
          data: {
            full_name: values.fullName,
            role: values.role,
          },
        },
      });

      if (error) {
        setMessage({
          text:
            error.code === "weak_password"
              ? t("passwordRules")
              : t("signupFailed"),
          type: "error",
        });
        return;
      }

      if (data.session) {
        toast.success(t("signupSuccess"));
        router.replace(
          values.role === "employer"
            ? "/dashboard/employer"
            : "/dashboard/seeker",
        );
        router.refresh();
        return;
      }

      setMessage({ text: t("signupCheckEmail"), type: "success" });
    } catch {
      setMessage({ text: t("signupFailed"), type: "error" });
    } finally {
      setIsLoading(false);
      requestLock.release();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor={`${formId}-fullName`}>{t("fullName")}</Label>
        <Input
          id={`${formId}-fullName`}
          autoComplete="name"
          aria-invalid={Boolean(errors.fullName)}
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="text-sm text-destructive">
            {errors.fullName.type === "too_big" ? t("nameMax") : t("nameMin")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${formId}-email`}>{t("email")}</Label>
        <Input
          id={`${formId}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${formId}-email-error` : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id={`${formId}-email-error`} className="text-sm text-destructive">
            {t("invalidEmail")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${formId}-password`}>{t("password")}</Label>
        <Input
          id={`${formId}-password`}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={`${formId}-password-rules`}
          {...register("password")}
        />
        <p id={`${formId}-password-rules`} className="text-xs text-muted-foreground">
          {t("passwordRules")}
        </p>
        {errors.password && (
          <p className="text-sm text-destructive">
            {errors.password.type === "too_small"
              ? t("passwordMin")
              : errors.password.type === "too_big"
                ? t("passwordMax")
                : t("passwordRules")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${formId}-confirmPassword`}>{t("confirmPassword")}</Label>
        <Input
          id={`${formId}-confirmPassword`}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={
            errors.confirmPassword ? `${formId}-confirmPassword-error` : undefined
          }
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && (
          <p
            id={`${formId}-confirmPassword-error`}
            className="text-sm text-destructive"
          >
            {errors.confirmPassword.type === "too_small"
              ? t("confirmPasswordRequired")
              : t("passwordMismatch")}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">{t("accountType")}</Label>
        <select
          id="role"
          {...register("role")}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="seeker">{t("seeker")}</option>
          <option value="employer">{t("employer")}</option>
        </select>
      </div>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`text-sm ${
            message.type === "error" ? "text-destructive" : "text-green-700 dark:text-green-400"
          }`}
        >
          {message.text}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {isLoading ? t("signingUp") : t("signup")}
      </Button>
    </form>
  );
}
