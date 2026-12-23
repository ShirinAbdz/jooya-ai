"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const requestLock = useRequestLock();
  const formId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    if (
      !requestLock.acquire(() => {
        setMessage(t("requestInProgress"));
      })
    ) {
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setMessage(
          error.code === "email_not_confirmed"
            ? t("emailNotConfirmed")
            : t("loginFailed"),
        );
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        setMessage(t("loginProfileFailed"));
        return;
      }

      toast.success(t("loginSuccess"));
      router.replace(
        profile.role === "employer"
          ? "/dashboard/employer"
          : "/dashboard/seeker",
      );
      router.refresh();
    } catch {
      setMessage(t("loginUnavailable"));
    } finally {
      setIsLoading(false);
      requestLock.release();
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
          autoComplete="current-password"
          dir="ltr"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? `${formId}-password-error` : undefined}
          {...register("password")}
        />
        {errors.password && (
          <p id={`${formId}-password-error`} className="text-sm text-destructive">
            {t("enterPassword")}
          </p>
        )}
      </div>

      {message && (
        <p role="alert" aria-live="polite" className="text-sm text-destructive">
          {message}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {isLoading ? t("loggingIn") : t("login")}
      </Button>
    </form>
  );
}
