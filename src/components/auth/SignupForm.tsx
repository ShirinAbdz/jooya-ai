"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignupForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const locale = useLocale();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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
      role: "seeker",
    },
  });

  async function onSubmit(values: SignupInput) {
    setIsLoading(true);
    setMessage("");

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

      if (error) throw error;

      if (data.session) {
        router.replace(
          values.role === "employer"
            ? "/dashboard/employer"
            : "/dashboard/seeker",
        );
        router.refresh();
        return;
      }

      setMessage(t("signupCheckEmail"));
    } catch {
      setMessage(t("signupFailed"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="fullName">{t("fullName")}</Label>
        <Input id="fullName" {...register("fullName")} />
        {errors.fullName && (
          <p className="text-sm text-destructive">{t("nameMin")}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && (
          <p className="text-sm text-destructive">{t("invalidEmail")}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password && (
          <p className="text-sm text-destructive">{t("passwordMin")}</p>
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
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <Button type="submit" className="w-full" isLoading={isLoading}>
        {isLoading ? t("signingUp") : t("signup")}
      </Button>
    </form>
  );
}
